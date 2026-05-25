import os
import uuid
from datetime import datetime, date
from dotenv import load_dotenv

# Optional supabase import — may be unavailable on systems without C++ build tools
try:
    from supabase import create_client
    HAS_SUPABASE = True
except (ImportError, Exception):
    create_client = None
    HAS_SUPABASE = False

# Optional psycopg2 import for robust offline execution without pg_config
try:
    import psycopg2
    from psycopg2.extras import RealDictCursor
    HAS_PSYCOPG2 = True
except ImportError:
    HAS_PSYCOPG2 = False
    RealDictCursor = None

# Load environment variables
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
DATABASE_URL = os.getenv("DATABASE_URL")

class MockDatabase:
    def __init__(self):
        print("[DB] Initializing Mock Database in-memory...")
        
        # User roles and details (hashes correspond to password 'admin123' and 'user123')
        self.users = [
            {
                "id": "e63a8da4-10b2-4d2c-80a5-fb7c9c0b1156",
                "name": "System Administrator",
                "email": "admin@pandemic.gov",
                "password_hash": "$2b$12$laRLIAV0ghNmey5XiJtjH.3YisPghiot13LYLLMOuya1ccXhYu1ne",
                "role": "admin",
                "created_at": datetime.now()
            },
            {
                "id": "fb50d03b-d5bb-41a9-b3a6-896898deca27",
                "name": "John Doe",
                "email": "user@pandemic.gov",
                "password_hash": "$2b$12$rD1XGTMACylM/6SrMyaneObdZIMQoTWSTs3adxhWnpyEfC.fx/F4i",
                "role": "user",
                "created_at": datetime.now()
            }
        ]

        self.viruses = [
            {
                "virus_id": "c01a938c-8c43-4e4b-9721-3a056a2e4bbf",
                "virus_name": "COVID-19",
                "virus_type": "RNA Coronavirus",
                "symptoms": "Fever, Dry Cough, Fatigue, Loss of Taste or Smell, Shortness of Breath",
                "spread_method": "Airborne (Respiratory Droplets)",
                "severity_level": "Critical",
                "prevention_methods": "Mask wearing, Social distancing, Vaccination, Hand hygiene, Quarantine",
                "first_detected": date(2019, 12, 1),
                "description": "Severe acute respiratory syndrome coronavirus 2 (SARS-CoV-2) is the strain of coronavirus that causes COVID-19, which triggered a global pandemic."
            },
            {
                "virus_id": "d02b938c-9d43-4e4b-9721-3b056a2e4cc0",
                "virus_name": "H1N1 Influenza (Swine Flu)",
                "virus_type": "RNA Orthomyxovirus",
                "symptoms": "Fever, Cough, Sore Throat, Body Aches, Headache, Chills, Fatigue",
                "spread_method": "Airborne (Droplets and Aerosols)",
                "severity_level": "High",
                "prevention_methods": "Annual flu vaccine, Wash hands frequently, Avoid touching face, Cover coughs",
                "first_detected": date(2009, 4, 12),
                "description": "A subtype of Influenza A virus that caused the 2009 flu pandemic, spreading rapidly across the globe."
            },
            {
                "virus_id": "e03c938c-0e43-4e4b-9721-3c056a2e4dd1",
                "virus_name": "Ebola Virus Disease",
                "virus_type": "Filovirus",
                "symptoms": "Fever, Severe Headache, Muscle Pain, Weakness, Fatigue, Diarrhea, Vomiting, Unexplained Bleeding",
                "spread_method": "Direct Contact (Body Fluids)",
                "severity_level": "Critical",
                "prevention_methods": "Avoid contact with blood/body fluids of infected, Avoid contact with bats/monkeys, Hand hygiene, Safe burials",
                "first_detected": date(1976, 6, 26),
                "description": "A highly severe disease caused by Ebola virus, often fatal if untreated, native to parts of Central and West Africa."
            },
            {
                "virus_id": "f04d938c-1f43-4e4b-9721-3d056a2e4ee2",
                "virus_name": "Zika Virus",
                "virus_type": "Flavivirus",
                "symptoms": "Fever, Rash, Conjunctivitis, Muscle and Joint Pain, Malaise, Headache",
                "spread_method": "Vector-borne (Aedes Mosquitoes)",
                "severity_level": "Medium",
                "prevention_methods": "Mosquito repellent, Protective clothing, Mosquito control nets, Safe sex practices",
                "first_detected": date(1947, 4, 15),
                "description": "Spread primarily by Aedes mosquitoes. Can cause microcephaly and other birth defects in infants when mothers are infected during pregnancy."
            },
            {
                "virus_id": "a05e938c-2a43-4e4b-9721-3e056a2e4ff3",
                "virus_name": "Tuberculosis",
                "virus_type": "Mycobacterium (Bacterial)",
                "symptoms": "Persistent Cough (sometimes with blood), Chest Pain, Weight Loss, Fatigue, Fever, Night Sweats",
                "spread_method": "Airborne (Aerosols from coughing)",
                "severity_level": "High",
                "prevention_methods": "BCG vaccine, Good ventilation, Cough etiquette, Immediate treatment of active cases",
                "first_detected": date(1882, 3, 24),
                "description": "A serious infectious disease caused by Mycobacterium tuberculosis that primarily affects the lungs."
            },
            {
                "virus_id": "b06f938c-3b43-4e4b-9721-3f056a2e50a4",
                "virus_name": "Dengue Fever",
                "virus_type": "Flavivirus",
                "symptoms": "High Fever, Severe Headache, Pain behind the eyes, Joint and Muscle pain, Rash, Mild Bleeding",
                "spread_method": "Vector-borne (Aedes Mosquitoes)",
                "severity_level": "Medium",
                "prevention_methods": "Eliminate standing water, Use insect repellent, Install window screens, Wear long sleeves",
                "first_detected": date(1779, 11, 20),
                "description": "A mosquito-borne viral disease that is widely distributed in tropical and subtropical regions."
            }
        ]

        self.countries = [
            {"country_id": "aa11a22b-33c4-4d5e-66f7-888888888881", "country_name": "United States", "population": 331893745, "continent": "North America", "healthcare_index": 72.80},
            {"country_id": "bb11a22b-33c4-4d5e-66f7-888888888882", "country_name": "India", "population": 1408044253, "continent": "Asia", "healthcare_index": 65.20},
            {"country_id": "cc11a22b-33c4-4d5e-66f7-888888888883", "country_name": "Brazil", "population": 215313498, "continent": "South America", "healthcare_index": 56.40},
            {"country_id": "dd11a22b-33c4-4d5e-66f7-888888888884", "country_name": "United Kingdom", "population": 67326569, "continent": "Europe", "healthcare_index": 78.10},
            {"country_id": "ee11a22b-33c4-4d5e-66f7-888888888885", "country_name": "South Africa", "population": 59893885, "continent": "Africa", "healthcare_index": 51.50},
            {"country_id": "ff11a22b-33c4-4d5e-66f7-888888888886", "country_name": "Germany", "population": 83190556, "continent": "Europe", "healthcare_index": 82.50},
            {"country_id": "1111a22b-33c4-4d5e-66f7-888888888887", "country_name": "Australia", "population": 25688079, "continent": "Oceania", "healthcare_index": 84.20},
            {"country_id": "2222a22b-33c4-4d5e-66f7-888888888888", "country_name": "Japan", "population": 125681593, "continent": "Asia", "healthcare_index": 86.50},
            {"country_id": "3333a22b-33c4-4d5e-66f7-888888888889", "country_name": "Canada", "population": 38246108, "continent": "North America", "healthcare_index": 81.30}
        ]

        # Cases seed data
        covid_id = self.viruses[0]["virus_id"]
        flu_id = self.viruses[1]["virus_id"]
        ebola_id = self.viruses[2]["virus_id"]
        zika_id = self.viruses[3]["virus_id"]
        tb_id = self.viruses[4]["virus_id"]

        us_id = self.countries[0]["country_id"]
        india_id = self.countries[1]["country_id"]
        brazil_id = self.countries[2]["country_id"]
        sa_id = self.countries[4]["country_id"]
        germany_id = self.countries[5]["country_id"]

        self.pandemic_cases = [
            {"case_id": str(uuid.uuid4()), "virus_id": covid_id, "country_id": us_id, "total_cases": 103000000, "active_cases": 1500000, "recovered_cases": 100300000, "deaths": 1200000, "last_updated": datetime.now()},
            {"case_id": str(uuid.uuid4()), "virus_id": covid_id, "country_id": india_id, "total_cases": 44900000, "active_cases": 80000, "recovered_cases": 44290000, "deaths": 530000, "last_updated": datetime.now()},
            {"case_id": str(uuid.uuid4()), "virus_id": covid_id, "country_id": brazil_id, "total_cases": 37500000, "active_cases": 120000, "recovered_cases": 36680000, "deaths": 700000, "last_updated": datetime.now()},
            {"case_id": str(uuid.uuid4()), "virus_id": covid_id, "country_id": germany_id, "total_cases": 38400000, "active_cases": 60000, "recovered_cases": 38170000, "deaths": 170000, "last_updated": datetime.now()},
            
            {"case_id": str(uuid.uuid4()), "virus_id": flu_id, "country_id": us_id, "total_cases": 60800000, "active_cases": 5000, "recovered_cases": 60782500, "deaths": 12500, "last_updated": datetime.now()},
            {"case_id": str(uuid.uuid4()), "virus_id": flu_id, "country_id": india_id, "total_cases": 350000, "active_cases": 200, "recovered_cases": 347800, "deaths": 2000, "last_updated": datetime.now()},
            
            {"case_id": str(uuid.uuid4()), "virus_id": ebola_id, "country_id": sa_id, "total_cases": 1200, "active_cases": 5, "recovered_cases": 680, "deaths": 515, "last_updated": datetime.now()},
            
            {"case_id": str(uuid.uuid4()), "virus_id": zika_id, "country_id": brazil_id, "total_cases": 1500000, "active_cases": 1500, "recovered_cases": 1498000, "deaths": 500, "last_updated": datetime.now()},
            
            {"case_id": str(uuid.uuid4()), "virus_id": tb_id, "country_id": india_id, "total_cases": 2800000, "active_cases": 350000, "recovered_cases": 2100000, "deaths": 350000, "last_updated": datetime.now()},
            {"case_id": str(uuid.uuid4()), "virus_id": tb_id, "country_id": sa_id, "total_cases": 300000, "active_cases": 45000, "recovered_cases": 225000, "deaths": 30000, "last_updated": datetime.now()}
        ]

        self.vaccines = [
            {"vaccine_id": str(uuid.uuid4()), "vaccine_name": "Comirnaty (BNT162b2)", "virus_id": covid_id, "effectiveness": 95.00, "manufacturer": "Pfizer, BioNTech", "doses_required": 2},
            {"vaccine_id": str(uuid.uuid4()), "vaccine_name": "Spikevax (mRNA-1273)", "virus_id": covid_id, "effectiveness": 94.10, "manufacturer": "Moderna", "doses_required": 2},
            {"vaccine_id": str(uuid.uuid4()), "vaccine_name": "Covaxin (BBV152)", "virus_id": covid_id, "effectiveness": 77.80, "manufacturer": "Bharat Biotech", "doses_required": 2},
            {"vaccine_id": str(uuid.uuid4()), "vaccine_name": "Pandemrix", "virus_id": flu_id, "effectiveness": 85.00, "manufacturer": "GlaxoSmithKline", "doses_required": 1},
            {"vaccine_id": str(uuid.uuid4()), "vaccine_name": "Ervebo (rVSV-ZEBOV)", "virus_id": ebola_id, "effectiveness": 97.50, "manufacturer": "Merck & Co.", "doses_required": 1},
            {"vaccine_id": str(uuid.uuid4()), "vaccine_name": "BCG Vaccine", "virus_id": tb_id, "effectiveness": 80.00, "manufacturer": "Various Labs", "doses_required": 1}
        ]

        self.alerts = [
            {"alert_id": str(uuid.uuid4()), "virus_id": covid_id, "country_id": brazil_id, "alert_message": "Sudden increase in COVID-19 active cases in Sao Paulo region. Enhanced monitoring advised.", "risk_level": "Warning", "created_at": datetime.now()},
            {"alert_id": str(uuid.uuid4()), "virus_id": ebola_id, "country_id": sa_id, "alert_message": "New active transmission chain of Ebola detected. Isolation protocol activated.", "risk_level": "Critical", "created_at": datetime.now()},
            {"alert_id": str(uuid.uuid4()), "virus_id": tb_id, "country_id": india_id, "alert_message": "Multi-drug resistant (MDR) Tuberculosis cluster identified in northern districts.", "risk_level": "Critical", "created_at": datetime.now()},
            {"alert_id": str(uuid.uuid4()), "virus_id": zika_id, "country_id": brazil_id, "alert_message": "Seasonal increase in Aedes mosquito vectors. Rising Zika notifications reported.", "risk_level": "Info", "created_at": datetime.now()}
        ]

        self.search_history = [
            {"search_id": str(uuid.uuid4()), "user_id": "fb50d03b-d5bb-41a9-b3a6-896898deca27", "search_keyword": "COVID-19", "searched_at": datetime.now()},
            {"search_id": str(uuid.uuid4()), "user_id": "fb50d03b-d5bb-41a9-b3a6-896898deca27", "search_keyword": "Ebola vaccine", "searched_at": datetime.now()}
        ]

        self.bookmarks = [
            {"bookmark_id": str(uuid.uuid4()), "user_id": "fb50d03b-d5bb-41a9-b3a6-896898deca27", "virus_id": covid_id, "created_at": datetime.now()},
            {"bookmark_id": str(uuid.uuid4()), "user_id": "fb50d03b-d5bb-41a9-b3a6-896898deca27", "virus_id": ebola_id, "created_at": datetime.now()}
        ]

# Create global instance of MockDB
mock_db = MockDatabase()

class DatabaseManager:
    def __init__(self):
        self.mode = "mock"
        self.supabase_client = None
        self.postgres_conn = None

        if DATABASE_URL:
            if not HAS_PSYCOPG2:
                print("[WARN] DATABASE_URL provided but psycopg2 is not installed. Falling back to other modes.")
            else:
                try:
                    self.postgres_conn = psycopg2.connect(DATABASE_URL)
                    self.mode = "postgres"
                    print("[OK] Connected directly to PostgreSQL database via URL.")
                except Exception as e:
                    print(f"[ERR] Failed to connect directly to PostgreSQL: {e}")
        
        if self.mode == "mock" and SUPABASE_URL and SUPABASE_KEY:
            if not HAS_SUPABASE:
                print("[WARN] Supabase SDK not installed. Skipping Supabase connection.")
            else:
                try:
                    self.supabase_client = create_client(SUPABASE_URL, SUPABASE_KEY)
                    self.mode = "supabase"
                    print("[OK] Connected to Supabase via SDK.")
                except Exception as e:
                    print(f"[ERR] Failed to connect to Supabase SDK: {e}")
                
        if self.mode == "mock":
            print("[WARN] Operating in in-memory Mock Database mode.")

    # Generic query runner for read operations
    def execute_query(self, sql_query, params=None):
        if self.mode == "postgres":
            try:
                with self.postgres_conn.cursor(cursor_factory=RealDictCursor) as cur:
                    cur.execute(sql_query, params)
                    if cur.description:
                        return cur.fetchall()
                    self.postgres_conn.commit()
                    return []
            except Exception as e:
                print(f"Postgres Query Error: {e}")
                self.postgres_conn.rollback()
                return []
        
        # Supabase API mapping can be handled on specific resource level
        # To avoid writing a full query parser, we fall back or implement selective queries.
        # But having standard methods for resource access is much cleaner.
        return None

# Global DB manager instance
db_manager = DatabaseManager()
