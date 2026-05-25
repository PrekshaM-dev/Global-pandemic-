from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
import uuid
from datetime import datetime, date

from backend.database.connection import db_manager, mock_db
from backend.models.schemas import VirusCreate, VirusResponse
from backend.auth.security import get_current_admin

router = APIRouter(prefix="/api/viruses")

@router.get("", response_model=List[VirusResponse])
def get_viruses(search: Optional[str] = None):
    viruses_list = []
    
    if db_manager.mode == "mock":
        viruses_list = mock_db.viruses
    else:
        if db_manager.mode == "postgres":
            query = "SELECT * FROM viruses"
            viruses_list = db_manager.execute_query(query)
        elif db_manager.mode == "supabase":
            res = db_manager.supabase_client.table("viruses").select("*").execute()
            viruses_list = res.data

    if search:
        search_lower = search.lower()
        viruses_list = [
            v for v in viruses_list 
            if search_lower in v["virus_name"].lower() or search_lower in v["virus_type"].lower()
        ]
        
    return viruses_list

@router.get("/{virus_id}")
def get_virus_detail(virus_id: str):
    virus = None
    vaccines_list = []
    cases_summary = {"total_cases": 0, "active_cases": 0, "recovered_cases": 0, "deaths": 0, "countries_affected": 0}
    
    if db_manager.mode == "mock":
        # Find virus
        for v in mock_db.viruses:
            if str(v["virus_id"]) == virus_id:
                virus = v
                break
        if virus:
            # Find vaccines
            vaccines_list = [vac for vac in mock_db.vaccines if str(vac["virus_id"]) == virus_id]
            # Find cases
            for c in mock_db.pandemic_cases:
                if str(c["virus_id"]) == virus_id:
                    cases_summary["total_cases"] += c["total_cases"]
                    cases_summary["active_cases"] += c["active_cases"]
                    cases_summary["recovered_cases"] += c["recovered_cases"]
                    cases_summary["deaths"] += c["deaths"]
                    cases_summary["countries_affected"] += 1
    else:
        if db_manager.mode == "postgres":
            # Find virus
            virus_res = db_manager.execute_query("SELECT * FROM viruses WHERE virus_id = %s", (virus_id,))
            if virus_res:
                virus = virus_res[0]
                vaccines_list = db_manager.execute_query("SELECT * FROM vaccines WHERE virus_id = %s", (virus_id,))
                
                cases_res = db_manager.execute_query("""
                    SELECT COALESCE(SUM(total_cases), 0) as total_cases,
                           COALESCE(SUM(active_cases), 0) as active_cases,
                           COALESCE(SUM(recovered_cases), 0) as recovered_cases,
                           COALESCE(SUM(deaths), 0) as deaths,
                           COUNT(country_id) as countries_affected
                    FROM pandemic_cases WHERE virus_id = %s
                """, (virus_id,))
                if cases_res:
                    cases_summary = dict(cases_res[0])
        elif db_manager.mode == "supabase":
            virus_res = db_manager.supabase_client.table("viruses").select("*").eq("virus_id", virus_id).execute()
            if virus_res.data:
                virus = virus_res.data[0]
                vac_res = db_manager.supabase_client.table("vaccines").select("*").eq("virus_id", virus_id).execute()
                vaccines_list = vac_res.data
                
                cases_res = db_manager.supabase_client.table("pandemic_cases").select("total_cases, active_cases, recovered_cases, deaths").eq("virus_id", virus_id).execute()
                for c in cases_res.data:
                    cases_summary["total_cases"] += c["total_cases"]
                    cases_summary["active_cases"] += c["active_cases"]
                    cases_summary["recovered_cases"] += c["recovered_cases"]
                    cases_summary["deaths"] += c["deaths"]
                    cases_summary["countries_affected"] += 1

    if not virus:
        raise HTTPException(status_code=404, detail="Virus record not found")
        
    return {
        "virus": virus,
        "vaccines": vaccines_list,
        "cases_summary": cases_summary
    }

@router.post("", response_model=VirusResponse, status_code=status.HTTP_201_CREATED)
def create_virus(virus_data: VirusCreate, admin: dict = Depends(get_current_admin)):
    if db_manager.mode == "mock":
        # Check uniqueness
        for v in mock_db.viruses:
            if v["virus_name"].lower() == virus_data.virus_name.lower():
                raise HTTPException(status_code=400, detail="Virus name already exists")
                
        new_virus = {
            "virus_id": str(uuid.uuid4()),
            **virus_data.dict()
        }
        mock_db.viruses.append(new_virus)
        return new_virus
    else:
        if db_manager.mode == "postgres":
            check = db_manager.execute_query("SELECT * FROM viruses WHERE virus_name = %s", (virus_data.virus_name,))
            if check:
                raise HTTPException(status_code=400, detail="Virus name already exists")
                
            query = """
                INSERT INTO viruses (virus_name, virus_type, symptoms, spread_method, severity_level, prevention_methods, first_detected, description)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s) RETURNING *
            """
            result = db_manager.execute_query(query, (
                virus_data.virus_name, virus_data.virus_type, virus_data.symptoms,
                virus_data.spread_method, virus_data.severity_level, virus_data.prevention_methods,
                virus_data.first_detected, virus_data.description
            ))
            if result:
                return result[0]
        elif db_manager.mode == "supabase":
            try:
                check = db_manager.supabase_client.table("viruses").select("*").eq("virus_name", virus_data.virus_name).execute()
                if check.data:
                    raise HTTPException(status_code=400, detail="Virus name already exists")
                    
                res = db_manager.supabase_client.table("viruses").insert({
                    "virus_name": virus_data.virus_name,
                    "virus_type": virus_data.virus_type,
                    "symptoms": virus_data.symptoms,
                    "spread_method": virus_data.spread_method,
                    "severity_level": virus_data.severity_level,
                    "prevention_methods": virus_data.prevention_methods,
                    "first_detected": str(virus_data.first_detected),
                    "description": virus_data.description
                }).execute()
                if res.data:
                    return res.data[0]
            except Exception as e:
                raise HTTPException(status_code=500, detail=str(e))
                
    raise HTTPException(status_code=500, detail="Failed to create virus")

@router.put("/{virus_id}", response_model=VirusResponse)
def update_virus(virus_id: str, virus_data: VirusCreate, admin: dict = Depends(get_current_admin)):
    if db_manager.mode == "mock":
        for idx, v in enumerate(mock_db.viruses):
            if str(v["virus_id"]) == virus_id:
                # Update properties
                mock_db.viruses[idx] = {
                    "virus_id": virus_id,
                    **virus_data.dict()
                }
                return mock_db.viruses[idx]
        raise HTTPException(status_code=404, detail="Virus record not found")
    else:
        if db_manager.mode == "postgres":
            query = """
                UPDATE viruses 
                SET virus_name = %s, virus_type = %s, symptoms = %s, spread_method = %s, 
                    severity_level = %s, prevention_methods = %s, first_detected = %s, description = %s
                WHERE virus_id = %s RETURNING *
            """
            result = db_manager.execute_query(query, (
                virus_data.virus_name, virus_data.virus_type, virus_data.symptoms,
                virus_data.spread_method, virus_data.severity_level, virus_data.prevention_methods,
                virus_data.first_detected, virus_data.description, virus_id
            ))
            if result:
                return result[0]
            raise HTTPException(status_code=404, detail="Virus record not found")
        elif db_manager.mode == "supabase":
            res = db_manager.supabase_client.table("viruses").update({
                "virus_name": virus_data.virus_name,
                "virus_type": virus_data.virus_type,
                "symptoms": virus_data.symptoms,
                "spread_method": virus_data.spread_method,
                "severity_level": virus_data.severity_level,
                "prevention_methods": virus_data.prevention_methods,
                "first_detected": str(virus_data.first_detected),
                "description": virus_data.description
            }).eq("virus_id", virus_id).execute()
            if res.data:
                return res.data[0]
            raise HTTPException(status_code=404, detail="Virus record not found")
            
    raise HTTPException(status_code=500, detail="Failed to update virus")

@router.delete("/{virus_id}")
def delete_virus(virus_id: str, admin: dict = Depends(get_current_admin)):
    if db_manager.mode == "mock":
        initial_len = len(mock_db.viruses)
        mock_db.viruses = [v for v in mock_db.viruses if str(v["virus_id"]) != virus_id]
        if len(mock_db.viruses) < initial_len:
            # Cascade deletes
            mock_db.pandemic_cases = [c for c in mock_db.pandemic_cases if str(c["virus_id"]) != virus_id]
            mock_db.vaccines = [vac for vac in mock_db.vaccines if str(vac["virus_id"]) != virus_id]
            mock_db.alerts = [a for a in mock_db.alerts if str(a["virus_id"]) != virus_id]
            return {"status": "success", "message": "Virus deleted"}
        raise HTTPException(status_code=404, detail="Virus record not found")
    else:
        if db_manager.mode == "postgres":
            query = "DELETE FROM viruses WHERE virus_id = %s"
            db_manager.execute_query(query, (virus_id,))
            return {"status": "success", "message": "Virus deleted"}
        elif db_manager.mode == "supabase":
            res = db_manager.supabase_client.table("viruses").delete().eq("virus_id", virus_id).execute()
            return {"status": "success", "message": "Virus deleted"}
            
    raise HTTPException(status_code=500, detail="Failed to delete virus")
