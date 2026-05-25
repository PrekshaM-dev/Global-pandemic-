from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime, date

# --- Auth Schemas ---
class UserRegister(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=6)
    role: Optional[str] = "user" # 'user' or 'admin'

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    name: str
    email: EmailStr
    role: str
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

# --- Virus Schemas ---
class VirusBase(BaseModel):
    virus_name: str = Field(..., min_length=2, max_length=100)
    virus_type: str = Field(..., min_length=2, max_length=50)
    symptoms: str
    spread_method: str
    severity_level: str # 'Low', 'Medium', 'High', 'Critical'
    prevention_methods: str
    first_detected: date
    description: Optional[str] = None

class VirusCreate(VirusBase):
    pass

class VirusResponse(VirusBase):
    virus_id: str

    class Config:
        from_attributes = True

# --- Country Schemas ---
class CountryBase(BaseModel):
    country_name: str = Field(..., min_length=2, max_length=100)
    population: int = Field(..., gt=0)
    continent: str
    healthcare_index: float = Field(..., ge=0.0, le=100.0)

class CountryCreate(CountryBase):
    pass

class CountryResponse(CountryBase):
    country_id: str

    class Config:
        from_attributes = True

# --- Case Schemas ---
class CaseBase(BaseModel):
    virus_id: str
    country_id: str
    total_cases: int = Field(0, ge=0)
    active_cases: int = Field(0, ge=0)
    recovered_cases: int = Field(0, ge=0)
    deaths: int = Field(0, ge=0)

class CaseCreate(CaseBase):
    pass

class CaseResponse(CaseBase):
    case_id: str
    last_updated: datetime
    virus_name: Optional[str] = None
    country_name: Optional[str] = None

    class Config:
        from_attributes = True

# --- Vaccine Schemas ---
class VaccineBase(BaseModel):
    vaccine_name: str
    virus_id: str
    effectiveness: float = Field(..., ge=0.0, le=100.0)
    manufacturer: str
    doses_required: int = Field(1, ge=1)

class VaccineCreate(VaccineBase):
    pass

class VaccineResponse(VaccineBase):
    vaccine_id: str

    class Config:
        from_attributes = True

# --- Alert Schemas ---
class AlertBase(BaseModel):
    virus_id: str
    country_id: str
    alert_message: str
    risk_level: str # 'Info', 'Warning', 'Critical'

class AlertCreate(AlertBase):
    pass

class AlertResponse(AlertBase):
    alert_id: str
    created_at: datetime
    virus_name: Optional[str] = None
    country_name: Optional[str] = None

    class Config:
        from_attributes = True

# --- Bookmark & Search History ---
class BookmarkCreate(BaseModel):
    virus_id: str

class BookmarkResponse(BaseModel):
    bookmark_id: str
    user_id: str
    virus_id: str
    virus_name: Optional[str] = None
    created_at: datetime

class SearchHistoryResponse(BaseModel):
    search_id: str
    user_id: str
    search_keyword: str
    searched_at: datetime
