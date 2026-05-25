from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Optional
import uuid

from backend.database.connection import db_manager, mock_db
from backend.models.schemas import CountryCreate, CountryResponse
from backend.auth.security import get_current_admin

router = APIRouter(prefix="/api/countries")

@router.get("", response_model=List[CountryResponse])
def get_countries(search: Optional[str] = None):
    countries_list = []
    
    if db_manager.mode == "mock":
        countries_list = mock_db.countries
    else:
        if db_manager.mode == "postgres":
            query = "SELECT * FROM countries ORDER BY country_name ASC"
            countries_list = db_manager.execute_query(query)
        elif db_manager.mode == "supabase":
            res = db_manager.supabase_client.table("countries").select("*").order("country_name").execute()
            countries_list = res.data

    if search:
        search_lower = search.lower()
        countries_list = [c for c in countries_list if search_lower in c["country_name"].lower()]
        
    return countries_list

@router.get("/{country_id}")
def get_country_detail(country_id: str):
    country = None
    cases_list = []
    
    if db_manager.mode == "mock":
        # Find country
        for c in mock_db.countries:
            if str(c["country_id"]) == country_id:
                country = c
                break
        if country:
            # Find cases and join virus name
            for pc in mock_db.pandemic_cases:
                if str(pc["country_id"]) == country_id:
                    virus_name = "Unknown Virus"
                    for v in mock_db.viruses:
                        if v["virus_id"] == pc["virus_id"]:
                            virus_name = v["virus_name"]
                            break
                    cases_list.append({
                        **pc,
                        "virus_name": virus_name
                    })
    else:
        if db_manager.mode == "postgres":
            country_res = db_manager.execute_query("SELECT * FROM countries WHERE country_id = %s", (country_id,))
            if country_res:
                country = country_res[0]
                cases_list = db_manager.execute_query("""
                    SELECT pc.*, v.virus_name 
                    FROM pandemic_cases pc
                    JOIN viruses v ON pc.virus_id = v.virus_id
                    WHERE pc.country_id = %s
                """, (country_id,))
        elif db_manager.mode == "supabase":
            c_res = db_manager.supabase_client.table("countries").select("*").eq("country_id", country_id).execute()
            if c_res.data:
                country = c_res.data[0]
                pc_res = db_manager.supabase_client.table("pandemic_cases").select("*, viruses(virus_name)").eq("country_id", country_id).execute()
                for item in pc_res.data:
                    cases_list.append({
                        "case_id": item["case_id"],
                        "virus_id": item["virus_id"],
                        "country_id": item["country_id"],
                        "total_cases": item["total_cases"],
                        "active_cases": item["active_cases"],
                        "recovered_cases": item["recovered_cases"],
                        "deaths": item["deaths"],
                        "last_updated": item["last_updated"],
                        "virus_name": item["viruses"]["virus_name"] if item.get("viruses") else "Unknown"
                    })

    if not country:
        raise HTTPException(status_code=404, detail="Country record not found")
        
    return {
        "country": country,
        "cases": cases_list
    }

@router.post("", response_model=CountryResponse, status_code=status.HTTP_201_CREATED)
def create_country(country_data: CountryCreate, admin: dict = Depends(get_current_admin)):
    if db_manager.mode == "mock":
        # Check uniqueness
        for c in mock_db.countries:
            if c["country_name"].lower() == country_data.country_name.lower():
                raise HTTPException(status_code=400, detail="Country already exists")
                
        new_country = {
            "country_id": str(uuid.uuid4()),
            **country_data.dict()
        }
        mock_db.countries.append(new_country)
        return new_country
    else:
        if db_manager.mode == "postgres":
            check = db_manager.execute_query("SELECT * FROM countries WHERE country_name = %s", (country_data.country_name,))
            if check:
                raise HTTPException(status_code=400, detail="Country already exists")
            query = """
                INSERT INTO countries (country_name, population, continent, healthcare_index)
                VALUES (%s, %s, %s, %s) RETURNING *
            """
            result = db_manager.execute_query(query, (
                country_data.country_name, country_data.population,
                country_data.continent, country_data.healthcare_index
            ))
            if result:
                return result[0]
        elif db_manager.mode == "supabase":
            check = db_manager.supabase_client.table("countries").select("*").eq("country_name", country_data.country_name).execute()
            if check.data:
                raise HTTPException(status_code=400, detail="Country already exists")
            res = db_manager.supabase_client.table("countries").insert({
                "country_name": country_data.country_name,
                "population": country_data.population,
                "continent": country_data.continent,
                "healthcare_index": country_data.healthcare_index
            }).execute()
            if res.data:
                return res.data[0]
                
    raise HTTPException(status_code=500, detail="Failed to create country")

@router.put("/{country_id}", response_model=CountryResponse)
def update_country(country_id: str, country_data: CountryCreate, admin: dict = Depends(get_current_admin)):
    if db_manager.mode == "mock":
        for idx, c in enumerate(mock_db.countries):
            if str(c["country_id"]) == country_id:
                mock_db.countries[idx] = {
                    "country_id": country_id,
                    **country_data.dict()
                }
                return mock_db.countries[idx]
        raise HTTPException(status_code=404, detail="Country record not found")
    else:
        if db_manager.mode == "postgres":
            query = """
                UPDATE countries 
                SET country_name = %s, population = %s, continent = %s, healthcare_index = %s
                WHERE country_id = %s RETURNING *
            """
            result = db_manager.execute_query(query, (
                country_data.country_name, country_data.population,
                country_data.continent, country_data.healthcare_index, country_id
            ))
            if result:
                return result[0]
            raise HTTPException(status_code=404, detail="Country record not found")
        elif db_manager.mode == "supabase":
            res = db_manager.supabase_client.table("countries").update({
                "country_name": country_data.country_name,
                "population": country_data.population,
                "continent": country_data.continent,
                "healthcare_index": country_data.healthcare_index
            }).eq("country_id", country_id).execute()
            if res.data:
                return res.data[0]
            raise HTTPException(status_code=404, detail="Country record not found")
            
    raise HTTPException(status_code=500, detail="Failed to update country")

@router.delete("/{country_id}")
def delete_country(country_id: str, admin: dict = Depends(get_current_admin)):
    if db_manager.mode == "mock":
        initial_len = len(mock_db.countries)
        mock_db.countries = [c for c in mock_db.countries if str(c["country_id"]) != country_id]
        if len(mock_db.countries) < initial_len:
            # Cascade deletes
            mock_db.pandemic_cases = [pc for pc in mock_db.pandemic_cases if str(pc["country_id"]) != country_id]
            mock_db.alerts = [a for a in mock_db.alerts if str(a["country_id"]) != country_id]
            return {"status": "success", "message": "Country deleted"}
        raise HTTPException(status_code=404, detail="Country record not found")
    else:
        if db_manager.mode == "postgres":
            query = "DELETE FROM countries WHERE country_id = %s"
            db_manager.execute_query(query, (country_id,))
            return {"status": "success", "message": "Country deleted"}
        elif db_manager.mode == "supabase":
            db_manager.supabase_client.table("countries").delete().eq("country_id", country_id).execute()
            return {"status": "success", "message": "Country deleted"}
            
    raise HTTPException(status_code=500, detail="Failed to delete country")
