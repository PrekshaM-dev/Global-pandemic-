# Global Pandemic & Virus Spread Monitoring System

## 🌐 Overview
A full‑stack web application that tracks virus outbreaks, case statistics, vaccines, and alerts across countries.  
- **Backend** – FastAPI with optional PostgreSQL, Supabase, or an in‑memory `MockDatabase` fallback.  
- **Frontend** – Vite + React using a futuristic dark‑theme with glass‑morphic cards, neon cyan/purple accents, and smooth micro‑animations.  
- **Features** – Auth (JWT), CRUD for users/viruses/countries, real‑time dashboards, CSV export, auto‑refresh, Radar charts, and offline mock mode.

---

## 📁 Repository Layout
```
.
├─ backend/                # FastAPI server
│  ├─ main.py
│  ├─ requirements.txt
│  ├─ routes/            # CRUD endpoints
│  └─ models/            # Pydantic schemas & SQLAlchemy‑style models
│
├─ src/                    # React UI
│  ├─ pages/             # Page components (Home, Analytics, CountryAnalytics, …)
│  ├─ components/        # Reusable UI widgets (RadarChart, Table, CSVExportButton)
│  ├─ context/          # Auth & Theme context providers
│  └─ assets/            # Images / icons used in the UI
│
├─ database_schema.sql     # Supabase‑compatible PostgreSQL DDL
├─ seed_data.sql           # Sample data for quick local runs
├─ README.md               # **THIS FILE** – documentation (you are reading it)
└─ walkthrough.md          # Post‑implementation verification notes
```

---

## 🗂️ ER Diagram (PostgreSQL / Supabase)
```mermaid
erDiagram
    USERS ||--o{ SEARCH_HISTORY : creates
    USERS ||--o{ BOOKMARKS : creates
    USERS ||--o{ ALERTS : receives
    USERS ||--o{ VACCINES : administers
    USERS ||--o{ PANDEMIC_CASES : tracks
    USERS ||--o{ VIRUSES : registers
    USERS ||--o{ COUNTRIES : monitors

    VIRUSES ||--o{ PANDEMIC_CASES : "affects"
    COUNTRIES ||--o{ PANDEMIC_CASES : "has"
    VIRUSES ||--o{ VACCINES : "targeted by"
    VIRUSES ||--o{ ALERTS : "triggers"
    COUNTRIES ||--o{ ALERTS : "receives"
    USERS ||--o{ BOOKMARKS : "saves"
    BOOKMARKS ||--|{ VIRUSES : "bookmark"
    BOOKMARKS ||--|{ USERS : "by"
```

---

## ✅ Normalization (up to 3NF)
| Table | 1NF | 2NF | 3NF |
|-------|------|------|------|
| **users** | Atomic columns, unique PK (`id`). | No partial dependencies (PK is single column). | No transitive dependencies – all non‑key columns describe the user itself. |
| **viruses** | Atomic fields, PK (`virus_id`). | All non‑key attributes depend on full PK. | No transitive dependencies (e.g., `severity_level` does not depend on `virus_name`). |
| **countries** | Atomic, PK (`country_id`). | Full‑PK dependency satisfied. | No transitive dependencies. |
| **pandemic_cases** | Composite PK (`virus_id`, `country_id`). | No partial dependencies – each non‑key attribute depends on both virus and country. | All non‑key columns depend only on the composite PK; no attribute depends on another non‑key column. |
| **vaccines** | Atomic, PK (`vaccine_id`). | Full‑PK dependency. | No transitive dependencies – `effectiveness` describes the vaccine, not another column. |
| **alerts**, **search_history**, **bookmarks** – similarly satisfy 1NF‑3NF.

---

## 🛠️ Setup & Run
1. **Clone the repo**
   ```bash
   git clone <repo‑url>
   cd "Virus protection dbms"
   ```
2. **Create a virtual environment**
   ```bash
   python -m venv .venv
   .venv\Scripts\activate   # Windows PowerShell
   ```
3. **Install backend dependencies**
   ```bash
   pip install -r backend/requirements.txt
   ```
4. **Environment variables** – copy `.env.example` to `.env` and set:
   - `DATABASE_URL` – optional PostgreSQL/Supabase URL.  
   - `SUPABASE_URL` & `SUPABASE_KEY` – if you use Supabase.  
   - `JWT_SECRET_KEY` – any long random string.  
   - `FAKE_MODE=true` – forces the in‑memory `MockDatabase` (useful for offline dev).
5. **Run the backend**
   ```bash
   uvicorn backend.main:app --reload
   ```
   API docs available at `http://127.0.0.1:8000/docs`.
6. **Frontend**
   ```bash
   cd src
   npm install
   npm run dev
   ```
   Open `http://localhost:5173` in a browser.
7. **Database** (optional) – execute `database_schema.sql` and `seed_data.sql` on a PostgreSQL instance if you want a persistent store.

---

## 🎨 UI Design Highlights
- Dark‑mode with HSL‑based neon cyan/purple accents.
- Glass‑morphic cards using `backdrop-filter: blur(12px)`.
- Subtle hover micro‑animations (`transform: translateY(-2px)`, opacity fades).
- Responsive grid layout; mobile‑first breakpoints.
- CSV export button with tooltip, auto‑refresh every 60 s (configurable).

---

## 📊 Verification Steps (see `walkthrough.md`)
1. **Backend** – Imported without errors, mock DB initialized, routes reachable via Swagger.
2. **Frontend** – Pages render, dashboards poll every 60 s, CSV export produces a correctly‑formatted file.
3. **Auth** – JWT issuance, role‑based protection, password hashing verified.
4. **Offline mode** – With `FAKE_MODE=true` the app works without a running PostgreSQL instance.
5. **Styling** – All Tailwind/CSS replacements compile; no Tailwind build errors.
6. **Cross‑browser** – Tested in Chrome & Edge, UI scales correctly.

---

## 📌 Known Limitations & Future Work
- Real‑time WebSocket push notifications are planned for alerts.  
- Dark‑mode toggle currently reads from `ThemeContext`; a user preference store could be added.  
- Full‑text search across virus descriptions is not yet indexed.

---

*Happy hacking!* 🚀
