from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
import uuid
from datetime import datetime

from backend.database.connection import db_manager, mock_db
from backend.models.schemas import CaseCreate, CaseResponse
from backend.auth.security import get_current_admin

router = APIRouter(prefix="/api/cases")

def check_cases_constraint(total, active, recovered, deaths):
    if total < (active + recovered + deaths):
        raise HTTPException(
            status_code=400, 
            detail="Integrity Constraint Violation: total_cases must be greater than or equal to the sum of active, recovered, and deaths."
        )

@router.get("", response_model=List[CaseResponse])
def get_cases(virus_id: Optional[str] = None, country_id: Optional[str] = None):
    cases_list = []
    
    if db_manager.mode == "mock":
        # Simulate join
        for pc in mock_db.pandemic_cases:
            virus_name = "Unknown Virus"
            for v in mock_db.viruses:
                if str(v["virus_id"]) == str(pc["virus_id"]):
                    virus_name = v["virus_name"]
                    break
            country_name = "Unknown Country"
            for c in mock_db.countries:
                if str(c["country_id"]) == str(pc["country_id"]):
                    country_name = c["country_name"]
                    break
            cases_list.append({
                **pc,
                "virus_name": virus_name,
                "country_name": country_name
            })
    else:
        if db_manager.mode == "postgres":
            query = """
                SELECT pc.*, v.virus_name, c.country_name 
                FROM pandemic_cases pc
                JOIN viruses v ON pc.virus_id = v.virus_id
                JOIN countries c ON pc.country_id = c.country_id
                ORDER BY pc.total_cases DESC
            """
            cases_list = db_manager.execute_query(query)
        elif db_manager.mode == "supabase":
            res = db_manager.supabase_client.table("pandemic_cases").select("*, viruses(virus_name), countries(country_name)").execute()
            for item in res.data:
                cases_list.append({
                    "case_id": item["case_id"],
                    "virus_id": item["virus_id"],
                    "country_id": item["country_id"],
                    "total_cases": item["total_cases"],
                    "active_cases": item["active_cases"],
                    "recovered_cases": item["recovered_cases"],
                    "deaths": item["deaths"],
                    "last_updated": item["last_updated"],
                    "virus_name": item["viruses"]["virus_name"] if item.get("viruses") else "Unknown",
                    "country_name": item["countries"]["country_name"] if item.get("countries") else "Unknown"
                })

    # Filters
    if virus_id:
        cases_list = [c for c in cases_list if str(c["virus_id"]) == virus_id]
    if country_id:
        cases_list = [c for c in cases_list if str(c["country_id"]) == country_id]
        
    return cases_list

@router.post("", response_model=CaseResponse, status_code=status.HTTP_201_CREATED)
def create_case(case_data: CaseCreate, admin: dict = Depends(get_current_admin)):
    check_cases_constraint(
        case_data.total_cases, 
        case_data.active_cases, 
        case_data.recovered_cases, 
        case_data.deaths
    )
    
    if db_manager.mode == "mock":
        # Check uniqueness of virus_id + country_id
        for idx, pc in enumerate(mock_db.pandemic_cases):
            if str(pc["virus_id"]) == case_data.virus_id and str(pc["country_id"]) == case_data.country_id:
                # Upsert behavior
                mock_db.pandemic_cases[idx] = {
                    "case_id": pc["case_id"],
                    **case_data.dict(),
                    "last_updated": datetime.now()
                }
                return mock_db.pandemic_cases[idx]
                
        new_case = {
            "case_id": str(uuid.uuid4()),
            **case_data.dict(),
            "last_updated": datetime.now()
        }
        mock_db.pandemic_cases.append(new_case)
        return new_case
    else:
        if db_manager.mode == "postgres":
            query = """
                INSERT INTO pandemic_cases (virus_id, country_id, total_cases, active_cases, recovered_cases, deaths)
                VALUES (%s, %s, %s, %s, %s, %s)
                ON CONFLICT (virus_id, country_id) DO UPDATE 
                SET total_cases = EXCLUDED.total_cases, active_cases = EXCLUDED.active_cases,
                    recovered_cases = EXCLUDED.recovered_cases, deaths = EXCLUDED.deaths, last_updated = CURRENT_TIMESTAMP
                RETURNING *
            """
            result = db_manager.execute_query(query, (
                case_data.virus_id, case_data.country_id, case_data.total_cases,
                case_data.active_cases, case_data.recovered_cases, case_data.deaths
            ))
            if result:
                return result[0]
        elif db_manager.mode == "supabase":
            try:
                # Supabase Upsert
                res = db_manager.supabase_client.table("pandemic_cases").upsert({
                    "virus_id": case_data.virus_id,
                    "country_id": case_data.country_id,
                    "total_cases": case_data.total_cases,
                    "active_cases": case_data.active_cases,
                    "recovered_cases": case_data.recovered_cases,
                    "deaths": case_data.deaths,
                    "last_updated": datetime.now().isoformat()
                }, on_conflict="virus_id, country_id").execute()
                if res.data:
                    return res.data[0]
            except Exception as e:
                raise HTTPException(status_code=500, detail=str(e))
                
    raise HTTPException(status_code=500, detail="Failed to log case statistics")

@router.put("/{case_id}", response_model=CaseResponse)
def update_case(case_id: str, case_data: CaseCreate, admin: dict = Depends(get_current_admin)):
    check_cases_constraint(
        case_data.total_cases, 
        case_data.active_cases, 
        case_data.recovered_cases, 
        case_data.deaths
    )
    
    if db_manager.mode == "mock":
        for idx, pc in enumerate(mock_db.pandemic_cases):
            if str(pc["case_id"]) == case_id:
                mock_db.pandemic_cases[idx] = {
                    "case_id": case_id,
                    **case_data.dict(),
                    "last_updated": datetime.now()
                }
                return mock_db.pandemic_cases[idx]
        raise HTTPException(status_code=404, detail="Case record not found")
    else:
        if db_manager.mode == "postgres":
            query = """
                UPDATE pandemic_cases 
                SET virus_id = %s, country_id = %s, total_cases = %s, active_cases = %s, 
                    recovered_cases = %s, deaths = %s, last_updated = CURRENT_TIMESTAMP
                WHERE case_id = %s RETURNING *
            """
            result = db_manager.execute_query(query, (
                case_data.virus_id, case_data.country_id, case_data.total_cases,
                case_data.active_cases, case_data.recovered_cases, case_data.deaths, case_id
            ))
            if result:
                return result[0]
            raise HTTPException(status_code=404, detail="Case record not found")
        elif db_manager.mode == "supabase":
            res = db_manager.supabase_client.table("pandemic_cases").update({
                "virus_id": case_data.virus_id,
                "country_id": case_data.country_id,
                "total_cases": case_data.total_cases,
                "active_cases": case_data.active_cases,
                "recovered_cases": case_data.recovered_cases,
                "deaths": case_data.deaths,
                "last_updated": datetime.now().isoformat()
            }).eq("case_id", case_id).execute()
            if res.data:
                return res.data[0]
            raise HTTPException(status_code=404, detail="Case record not found")
            
    raise HTTPException(status_code=500, detail="Failed to update case statistics")

@router.delete("/{case_id}")
def delete_case(case_id: str, admin: dict = Depends(get_current_admin)):
    if db_manager.mode == "mock":
        initial_len = len(mock_db.pandemic_cases)
        mock_db.pandemic_cases = [pc for pc in mock_db.pandemic_cases if str(pc["case_id"]) != case_id]
        if len(mock_db.pandemic_cases) < initial_len:
            return {"status": "success", "message": "Case record deleted"}
        raise HTTPException(status_code=404, detail="Case record not found")
    else:
        if db_manager.mode == "postgres":
            query = "DELETE FROM pandemic_cases WHERE case_id = %s"
            db_manager.execute_query(query, (case_id,))
            return {"status": "success", "message": "Case record deleted"}
        elif db_manager.mode == "supabase":
            db_manager.supabase_client.table("pandemic_cases").delete().eq("case_id", case_id).execute()
            return {"status": "success", "message": "Case record deleted"}
            
    raise HTTPException(status_code=500, detail="Failed to delete case record")
