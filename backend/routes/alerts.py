from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
import uuid
from datetime import datetime

from backend.database.connection import db_manager, mock_db
from backend.models.schemas import AlertCreate, AlertResponse
from backend.auth.security import get_current_admin

router = APIRouter(prefix="/api/alerts")

@router.get("", response_model=List[AlertResponse])
def get_alerts():
    alerts_list = []
    
    if db_manager.mode == "mock":
        # Join virus & country details
        for a in mock_db.alerts:
            virus_name = "Unknown Virus"
            for v in mock_db.viruses:
                if str(v["virus_id"]) == str(a["virus_id"]):
                    virus_name = v["virus_name"]
                    break
            country_name = "Unknown Country"
            for c in mock_db.countries:
                if str(c["country_id"]) == str(a["country_id"]):
                    country_name = c["country_name"]
                    break
            alerts_list.append({
                **a,
                "virus_name": virus_name,
                "country_name": country_name
            })
    else:
        if db_manager.mode == "postgres":
            query = """
                SELECT a.*, v.virus_name, c.country_name 
                FROM alerts a
                LEFT JOIN viruses v ON a.virus_id = v.virus_id
                LEFT JOIN countries c ON a.country_id = c.country_id
                ORDER BY a.created_at DESC
            """
            alerts_list = db_manager.execute_query(query)
        elif db_manager.mode == "supabase":
            res = db_manager.supabase_client.table("alerts").select("*, viruses(virus_name), countries(country_name)").order("created_at", desc=True).execute()
            for item in res.data:
                alerts_list.append({
                    "alert_id": item["alert_id"],
                    "virus_id": item["virus_id"],
                    "country_id": item["country_id"],
                    "alert_message": item["alert_message"],
                    "risk_level": item["risk_level"],
                    "created_at": item["created_at"],
                    "virus_name": item["viruses"]["virus_name"] if item.get("viruses") else "Unknown",
                    "country_name": item["countries"]["country_name"] if item.get("countries") else "Unknown"
                })

    return alerts_list

@router.post("", response_model=AlertResponse, status_code=status.HTTP_201_CREATED)
def create_alert(alert_data: AlertCreate, admin: dict = Depends(get_current_admin)):
    if db_manager.mode == "mock":
        new_alert = {
            "alert_id": str(uuid.uuid4()),
            **alert_data.dict(),
            "created_at": datetime.now()
        }
        mock_db.alerts.insert(0, new_alert)
        return new_alert
    else:
        if db_manager.mode == "postgres":
            query = """
                INSERT INTO alerts (virus_id, country_id, alert_message, risk_level)
                VALUES (%s, %s, %s, %s) RETURNING *
            """
            result = db_manager.execute_query(query, (
                alert_data.virus_id, alert_data.country_id,
                alert_data.alert_message, alert_data.risk_level
            ))
            if result:
                return result[0]
        elif db_manager.mode == "supabase":
            res = db_manager.supabase_client.table("alerts").insert({
                "virus_id": alert_data.virus_id,
                "country_id": alert_data.country_id,
                "alert_message": alert_data.alert_message,
                "risk_level": alert_data.risk_level
            }).execute()
            if res.data:
                return res.data[0]
                
    raise HTTPException(status_code=500, detail="Failed to broadcast outbreak alert")

@router.delete("/{alert_id}")
def delete_alert(alert_id: str, admin: dict = Depends(get_current_admin)):
    if db_manager.mode == "mock":
        initial_len = len(mock_db.alerts)
        mock_db.alerts = [a for a in mock_db.alerts if str(a["alert_id"]) != alert_id]
        if len(mock_db.alerts) < initial_len:
            return {"status": "success", "message": "Alert deleted"}
        raise HTTPException(status_code=404, detail="Alert record not found")
    else:
        if db_manager.mode == "postgres":
            query = "DELETE FROM alerts WHERE alert_id = %s"
            db_manager.execute_query(query, (alert_id,))
            return {"status": "success", "message": "Alert deleted"}
        elif db_manager.mode == "supabase":
            db_manager.supabase_client.table("alerts").delete().eq("alert_id", alert_id).execute()
            return {"status": "success", "message": "Alert deleted"}
            
    raise HTTPException(status_code=500, detail="Failed to delete alert")
