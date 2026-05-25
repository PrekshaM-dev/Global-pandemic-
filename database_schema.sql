-- ==========================================
-- Database Schema for Global Pandemic & Virus Spread Monitoring System
-- Supabase PostgreSQL Compatible DDL
-- ==========================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Drop tables if they exist (clean setup)
DROP TABLE IF EXISTS bookmarks CASCADE;
DROP TABLE IF EXISTS alerts CASCADE;
DROP TABLE IF EXISTS search_history CASCADE;
DROP TABLE IF EXISTS vaccines CASCADE;
DROP TABLE IF EXISTS pandemic_cases CASCADE;
DROP TABLE IF EXISTS countries CASCADE;
DROP TABLE IF EXISTS viruses CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- 1. Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Viruses Table
CREATE TABLE viruses (
    virus_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    virus_name VARCHAR(100) UNIQUE NOT NULL,
    virus_type VARCHAR(50) NOT NULL, -- e.g., RNA, DNA, Retrovirus, Filovirus, Coronavirus
    symptoms TEXT NOT NULL,
    spread_method VARCHAR(100) NOT NULL, -- e.g., Airborne, Vector-borne, Direct Contact, Water-borne
    severity_level VARCHAR(20) NOT NULL CHECK (severity_level IN ('Low', 'Medium', 'High', 'Critical')),
    prevention_methods TEXT NOT NULL,
    first_detected DATE NOT NULL,
    description TEXT
);

-- 3. Countries Table
CREATE TABLE countries (
    country_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    country_name VARCHAR(100) UNIQUE NOT NULL,
    population BIGINT NOT NULL,
    continent VARCHAR(50) NOT NULL,
    healthcare_index DECIMAL(5,2) DEFAULT 0.00 CHECK (healthcare_index >= 0.00 AND healthcare_index <= 100.00)
);

-- 4. Pandemic Cases Table (Bridge Entity between Viruses & Countries)
CREATE TABLE pandemic_cases (
    case_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    virus_id UUID NOT NULL REFERENCES viruses(virus_id) ON DELETE CASCADE,
    country_id UUID NOT NULL REFERENCES countries(country_id) ON DELETE CASCADE,
    total_cases BIGINT DEFAULT 0 CHECK (total_cases >= 0),
    active_cases BIGINT DEFAULT 0 CHECK (active_cases >= 0),
    recovered_cases BIGINT DEFAULT 0 CHECK (recovered_cases >= 0),
    deaths BIGINT DEFAULT 0 CHECK (deaths >= 0),
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_cases_math CHECK (total_cases >= (active_cases + recovered_cases + deaths)),
    UNIQUE(virus_id, country_id)
);

-- 5. Vaccines Table
CREATE TABLE vaccines (
    vaccine_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    vaccine_name VARCHAR(100) NOT NULL,
    virus_id UUID NOT NULL REFERENCES viruses(virus_id) ON DELETE CASCADE,
    effectiveness DECIMAL(5,2) NOT NULL CHECK (effectiveness >= 0.00 AND effectiveness <= 100.00),
    manufacturer VARCHAR(100) NOT NULL,
    doses_required INT DEFAULT 1 CHECK (doses_required >= 1)
);

-- 6. Search History Table
CREATE TABLE search_history (
    search_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    search_keyword VARCHAR(255) NOT NULL,
    searched_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. Alerts Table
CREATE TABLE alerts (
    alert_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    virus_id UUID REFERENCES viruses(virus_id) ON DELETE CASCADE,
    country_id UUID REFERENCES countries(country_id) ON DELETE CASCADE,
    alert_message TEXT NOT NULL,
    risk_level VARCHAR(20) NOT NULL CHECK (risk_level IN ('Info', 'Warning', 'Critical')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 8. Bookmarks Table
CREATE TABLE bookmarks (
    bookmark_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    virus_id UUID NOT NULL REFERENCES viruses(virus_id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, virus_id)
);

-- Indexes for Query Optimization
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_viruses_name ON viruses(virus_name);
CREATE INDEX idx_countries_name ON countries(country_name);
CREATE INDEX idx_cases_totals ON pandemic_cases(total_cases DESC);
CREATE INDEX idx_alerts_created ON alerts(created_at DESC);
CREATE INDEX idx_search_user ON search_history(user_id);
CREATE INDEX idx_bookmarks_user ON bookmarks(user_id);
