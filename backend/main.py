from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse

from backend.database.connection import db_manager
from backend.routes import authentication, viruses, countries, cases, analytics, alerts

app = FastAPI(
    title="Global Pandemic & Virus Spread Monitoring System API",
    description="Backend API for real-time spread tracking, DBMS operations, analytics, and AI predictions.",
    version="1.0.0"
)

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to Vite frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(authentication.router, tags=["Authentication"])
app.include_router(viruses.router, tags=["Viruses"])
app.include_router(countries.router, tags=["Countries"])
app.include_router(cases.router, tags=["Pandemic Cases"])
app.include_router(analytics.router, tags=["Analytics & AI"])
app.include_router(alerts.router, tags=["Outbreak Alerts"])

@app.get("/")
def read_root():
    return {
        "status": "online",
        "system": "Global Pandemic & Virus Spread Monitoring System API",
        "database_mode": db_manager.mode,
        "docs_url": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
