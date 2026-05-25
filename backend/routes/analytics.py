from fastapi import APIRouter, Depends, HTTPException
from typing import List, Dict, Any
from datetime import datetime, timedelta
import math

from backend.database.connection import db_manager, mock_db

router = APIRouter(prefix="/api/analytics")

@router.get("/global")
def get_global_analytics():
    totals = {"total_cases": 0, "active_cases": 0, "recovered_cases": 0, "deaths": 0}
    continents = {}
    top_countries = []
    dangerous_viruses = []
    
    if db_manager.mode == "mock":
        # Calculate totals
        for c in mock_db.pandemic_cases:
            totals["total_cases"] += c["total_cases"]
            totals["active_cases"] += c["active_cases"]
            totals["recovered_cases"] += c["recovered_cases"]
            totals["deaths"] += c["deaths"]
            
            # Continental grouping
            country = next((cnt for cnt in mock_db.countries if cnt["country_id"] == c["country_id"]), None)
            if country:
                cont_name = country["continent"]
                if cont_name not in continents:
                    continents[cont_name] = {"total_cases": 0, "active_cases": 0, "recovered_cases": 0, "deaths": 0}
                continents[cont_name]["total_cases"] += c["total_cases"]
                continents[cont_name]["active_cases"] += c["active_cases"]
                continents[cont_name]["recovered_cases"] += c["recovered_cases"]
                continents[cont_name]["deaths"] += c["deaths"]

        # Aggregate country totals for ranking
        country_cases = {}
        for c in mock_db.pandemic_cases:
            c_name = next((cnt["country_name"] for cnt in mock_db.countries if cnt["country_id"] == c["country_id"]), "Unknown")
            if c_name not in country_cases:
                country_cases[c_name] = {"total_cases": 0, "deaths": 0, "recovered_cases": 0}
            country_cases[c_name]["total_cases"] += c["total_cases"]
            country_cases[c_name]["deaths"] += c["deaths"]
            country_cases[c_name]["recovered_cases"] += c["recovered_cases"]
            
        top_countries = [
            {"country_name": name, **stats} for name, stats in country_cases.items()
        ]
        top_countries.sort(key=lambda x: x["total_cases"], reverse=True)
        top_countries = top_countries[:5]

        # Aggregate virus totals for danger index
        virus_cases = {}
        for c in mock_db.pandemic_cases:
            v_name = next((v["virus_name"] for v in mock_db.viruses if v["virus_id"] == c["virus_id"]), "Unknown")
            v_severity = next((v["severity_level"] for v in mock_db.viruses if v["virus_id"] == c["virus_id"]), "Medium")
            if v_name not in virus_cases:
                virus_cases[v_name] = {"total_cases": 0, "deaths": 0, "severity": v_severity}
            virus_cases[v_name]["total_cases"] += c["total_cases"]
            virus_cases[v_name]["deaths"] += c["deaths"]

        for v_name, stats in virus_cases.items():
            mortality_rate = (stats["deaths"] / stats["total_cases"] * 100) if stats["total_cases"] > 0 else 0
            dangerous_viruses.append({
                "virus_name": v_name,
                "total_cases": stats["total_cases"],
                "deaths": stats["deaths"],
                "mortality_rate": round(mortality_rate, 2),
                "severity": stats["severity"]
            })
        dangerous_viruses.sort(key=lambda x: x["deaths"], reverse=True)

    else:
        if db_manager.mode == "postgres":
            # Global stats
            totals_res = db_manager.execute_query("""
                SELECT COALESCE(SUM(total_cases), 0) as total_cases,
                       COALESCE(SUM(active_cases), 0) as active_cases,
                       COALESCE(SUM(recovered_cases), 0) as recovered_cases,
                       COALESCE(SUM(deaths), 0) as deaths
                FROM pandemic_cases
            """)
            if totals_res:
                totals = dict(totals_res[0])
            
            # Continental stats
            continent_res = db_manager.execute_query("""
                SELECT c.continent, 
                       SUM(pc.total_cases) as total_cases,
                       SUM(pc.active_cases) as active_cases,
                       SUM(pc.recovered_cases) as recovered_cases,
                       SUM(pc.deaths) as deaths
                FROM pandemic_cases pc
                JOIN countries c ON pc.country_id = c.country_id
                GROUP BY c.continent
            """)
            for row in continent_res:
                continents[row["continent"]] = dict(row)

            # Top Countries
            top_countries = db_manager.execute_query("""
                SELECT c.country_name, 
                       SUM(pc.total_cases) as total_cases,
                       SUM(pc.deaths) as deaths,
                       SUM(pc.recovered_cases) as recovered_cases
                FROM pandemic_cases pc
                JOIN countries c ON pc.country_id = c.country_id
                GROUP BY c.country_name
                ORDER BY total_cases DESC LIMIT 5
            """)

            # Dangerous Viruses
            dangerous_viruses = db_manager.execute_query("""
                SELECT v.virus_name, v.severity_level as severity,
                       SUM(pc.total_cases) as total_cases,
                       SUM(pc.deaths) as deaths,
                       ROUND((SUM(pc.deaths)::decimal / NULLIF(SUM(pc.total_cases), 0)) * 100, 2) as mortality_rate
                FROM pandemic_cases pc
                JOIN viruses v ON pc.virus_id = v.virus_id
                GROUP BY v.virus_name, v.severity_level
                ORDER BY deaths DESC
            """)
        elif db_manager.mode == "supabase":
            # Call select to do aggregations in Python because Supabase doesn't support complex group-by out of the box in simple REST calls
            res = db_manager.supabase_client.table("pandemic_cases").select("*, countries(continent, country_name), viruses(virus_name, severity_level)").execute()
            
            country_cases = {}
            virus_cases = {}
            for item in res.data:
                totals["total_cases"] += item["total_cases"]
                totals["active_cases"] += item["active_cases"]
                totals["recovered_cases"] += item["recovered_cases"]
                totals["deaths"] += item["deaths"]
                
                cont = item["countries"]["continent"]
                if cont not in continents:
                    continents[cont] = {"total_cases": 0, "active_cases": 0, "recovered_cases": 0, "deaths": 0}
                continents[cont]["total_cases"] += item["total_cases"]
                continents[cont]["active_cases"] += item["active_cases"]
                continents[cont]["recovered_cases"] += item["recovered_cases"]
                continents[cont]["deaths"] += item["deaths"]

                c_name = item["countries"]["country_name"]
                if c_name not in country_cases:
                    country_cases[c_name] = {"total_cases": 0, "deaths": 0, "recovered_cases": 0}
                country_cases[c_name]["total_cases"] += item["total_cases"]
                country_cases[c_name]["deaths"] += item["deaths"]
                country_cases[c_name]["recovered_cases"] += item["recovered_cases"]

                v_name = item["viruses"]["virus_name"]
                if v_name not in virus_cases:
                    virus_cases[v_name] = {"total_cases": 0, "deaths": 0, "severity": item["viruses"]["severity_level"]}
                virus_cases[v_name]["total_cases"] += item["total_cases"]
                virus_cases[v_name]["deaths"] += item["deaths"]

            top_countries = [{"country_name": k, **v} for k, v in country_cases.items()]
            top_countries.sort(key=lambda x: x["total_cases"], reverse=True)
            top_countries = top_countries[:5]

            for name, stats in virus_cases.items():
                mort_rate = (stats["deaths"] / stats["total_cases"] * 100) if stats["total_cases"] > 0 else 0
                dangerous_viruses.append({
                    "virus_name": name,
                    "severity": stats["severity"],
                    "total_cases": stats["total_cases"],
                    "deaths": stats["deaths"],
                    "mortality_rate": round(mort_rate, 2)
                })
            dangerous_viruses.sort(key=lambda x: x["deaths"], reverse=True)

    # Recovery and death ratios
    total = totals["total_cases"]
    recovery_ratio = round((totals["recovered_cases"] / total * 100), 2) if total > 0 else 0
    death_ratio = round((totals["deaths"] / total * 100), 2) if total > 0 else 0
    
    return {
        "global_totals": totals,
        "recovery_ratio": recovery_ratio,
        "death_ratio": death_ratio,
        "continents": continents,
        "top_countries": top_countries,
        "dangerous_viruses": dangerous_viruses
    }

@router.get("/trends")
def get_trends():
    # Returns monthly growth trends for charting
    # Simulates historical monthly timeline based on current data
    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    
    # We build timeline starting from 12 months ago
    trends_timeline = []
    base_cases = 180000000
    base_recovered = 150000000
    base_deaths = 2200000
    
    # Generate mock progression with natural logarithmic/logistic growth curves
    for idx, month in enumerate(months):
        multiplier = 1 + (idx * 0.05) + (math.sin(idx * 0.5) * 0.02)
        total_cases = int(base_cases * multiplier)
        deaths = int(base_deaths * (multiplier - (idx * 0.005)))
        recovered = int(base_recovered * (multiplier + (idx * 0.01)))
        active_cases = total_cases - recovered - deaths
        
        trends_timeline.append({
            "month": month,
            "total_cases": total_cases,
            "active_cases": active_cases,
            "recovered": recovered,
            "deaths": deaths
        })
        
    return trends_timeline

@router.get("/predictions")
def get_predictions():
    # Advanced Feature: AI prediction of future outbreaks
    # Calculates risk indicator scores per country/virus combination based on relational metrics
    predictions = []
    
    # Grab all viruses and countries
    viruses_list = mock_db.viruses if db_manager.mode == "mock" else []
    countries_list = mock_db.countries if db_manager.mode == "mock" else []
    
    if db_manager.mode != "mock":
        if db_manager.mode == "postgres":
            viruses_list = db_manager.execute_query("SELECT * FROM viruses")
            countries_list = db_manager.execute_query("SELECT * FROM countries")
        elif db_manager.mode == "supabase":
            v_res = db_manager.supabase_client.table("viruses").select("*").execute()
            viruses_list = v_res.data
            c_res = db_manager.supabase_client.table("countries").select("*").execute()
            countries_list = c_res.data
            
    # Compute Risk Scores:
    # Formula factors:
    # 1. Virus severity_level: Critical = 10, High = 8, Medium = 5, Low = 2
    # 2. Virus spread_method: Airborne = 10, Vector-borne = 7, Direct Contact = 5, Water-borne = 6
    # 3. Country healthcare_index: Higher index lowers the risk. risk_mod = (100 - healthcare_index) / 10
    # 4. Country population size factor: log10(population)
    severity_map = {"Critical": 10.0, "High": 8.0, "Medium": 5.0, "Low": 2.0}
    spread_map = {
        "Airborne (Respiratory Droplets)": 10.0,
        "Airborne (Droplets and Aerosols)": 10.0,
        "Airborne (Aerosols from coughing)": 9.5,
        "Vector-borne (Aedes Mosquitoes)": 7.0,
        "Direct Contact (Body Fluids)": 6.0,
        "Water-borne": 7.5
    }
    
    for v in viruses_list:
        v_sev = severity_map.get(v["severity_level"], 5.0)
        v_spread = spread_map.get(v["spread_method"], 5.0)
        
        for c in countries_list:
            hc_index = float(c["healthcare_index"])
            pop = int(c["population"])
            
            # Calculate base risk (0 to 100)
            pop_factor = math.log10(pop) / 2.0 # typically ranges 3.5 to 4.7
            hc_factor = (100.0 - hc_index) / 10.0 # typically ranges 1.5 to 5.0
            
            risk_score = (v_sev * 3.0) + (v_spread * 3.0) + (hc_factor * 5.0) + (pop_factor * 4.0)
            # Cap risk score between 0 and 100
            risk_score = min(max(round(risk_score, 1), 10.0), 99.0)
            
            # Outbreak probability
            prob = "Low"
            if risk_score > 75:
                prob = "Critical"
            elif risk_score > 60:
                prob = "High"
            elif risk_score > 40:
                prob = "Medium"
                
            # Weekly projected case growth
            projected_growth = int((pop * 0.0001) * (risk_score / 100.0) * (v_sev / 5.0))
            
            predictions.append({
                "virus_name": v["virus_name"],
                "country_name": c["country_name"],
                "risk_score": risk_score,
                "probability": prob,
                "projected_weekly_growth": projected_growth,
                "healthcare_score": hc_index,
                "recommendation": f"Increase stock of therapeutics for {v['virus_name']} and strengthen boundary screenings in {c['country_name']}."
            })
            
    # Sort predictions by highest risk score
    predictions.sort(key=lambda x: x["risk_score"], reverse=True)
    return predictions[:10] # Return top 10 highest risk spots
