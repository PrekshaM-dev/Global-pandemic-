-- ==========================================
-- Seed Data for Global Pandemic & Virus Spread Monitoring System
-- Supabase PostgreSQL Compatible DML
-- ==========================================

-- Insert Users (Password hashes correspond to 'admin123' and 'user123' respectively, using bcrypt)
INSERT INTO users (name, email, password_hash, role) VALUES
('System Administrator', 'admin@pandemic.gov', '$2b$12$R9h/lIPzNgbpcG8vI15yOex0xx0ID.6t.PzUenp.G1z9NeqQJbEqS', 'admin'),
('John Doe', 'user@pandemic.gov', '$2b$12$EixZaYVK1YiYi1.YJb5fJebd9Tz5/QxL0r8wYF8W2N4h4H7m3cE5C', 'user');

-- Insert Viruses
INSERT INTO viruses (virus_name, virus_type, symptoms, spread_method, severity_level, prevention_methods, first_detected, description) VALUES
(
    'COVID-19', 
    'RNA Coronavirus', 
    'Fever, Dry Cough, Fatigue, Loss of Taste or Smell, Shortness of Breath', 
    'Airborne (Respiratory Droplets)', 
    'Critical', 
    'Mask wearing, Social distancing, Vaccination, Hand hygiene, Quarantine', 
    '2019-12-01', 
    'Severe acute respiratory syndrome coronavirus 2 (SARS-CoV-2) is the strain of coronavirus that causes COVID-19, which triggered a global pandemic.'
),
(
    'H1N1 Influenza (Swine Flu)', 
    'RNA Orthomyxovirus', 
    'Fever, Cough, Sore Throat, Body Aches, Headache, Chills, Fatigue', 
    'Airborne (Droplets and Aerosols)', 
    'High', 
    'Annual flu vaccine, Wash hands frequently, Avoid touching face, Cover coughs', 
    '2009-04-12', 
    'A subtype of Influenza A virus that caused the 2009 flu pandemic, spreading rapidly across the globe.'
),
(
    'Ebola Virus Disease', 
    'Filovirus', 
    'Fever, Severe Headache, Muscle Pain, Weakness, Fatigue, Diarrhea, Vomiting, Unexplained Bleeding', 
    'Direct Contact (Body Fluids)', 
    'Critical', 
    'Avoid contact with blood/body fluids of infected, Avoid contact with bats/monkeys, Hand hygiene, Safe burials', 
    '1976-06-26', 
    'A highly severe disease caused by Ebola virus, often fatal if untreated, native to parts of Central and West Africa.'
),
(
    'Zika Virus', 
    'Flavivirus', 
    'Fever, Rash, Conjunctivitis, Muscle and Joint Pain, Malaise, Headache', 
    'Vector-borne (Aedes Mosquitoes)', 
    'Medium', 
    'Mosquito repellent, Protective clothing, Mosquito control nets, Safe sex practices', 
    '1947-04-15', 
    'Spread primarily by Aedes mosquitoes. Can cause microcephaly and other birth defects in infants when mothers are infected during pregnancy.'
),
(
    'Tuberculosis', 
    'Mycobacterium (Bacterial)', 
    'Persistent Cough (sometimes with blood), Chest Pain, Weight Loss, Fatigue, Fever, Night Sweats', 
    'Airborne (Aerosols from coughing)', 
    'High', 
    'BCG vaccine, Good ventilation, Cough etiquette, Immediate treatment of active cases', 
    '1882-03-24', 
    'A serious infectious disease caused by Mycobacterium tuberculosis that primarily affects the lungs.'
),
(
    'Dengue Fever', 
    'Flavivirus', 
    'High Fever, Severe Headache, Pain behind the eyes, Joint and Muscle pain, Rash, Mild Bleeding', 
    'Vector-borne (Aedes Mosquitoes)', 
    'Medium', 
    'Eliminate standing water, Use insect repellent, Install window screens, Wear long sleeves', 
    '1779-11-20', 
    'A mosquito-borne viral disease that is widely distributed in tropical and subtropical regions.'
);

-- Insert Countries
INSERT INTO countries (country_name, population, continent, healthcare_index) VALUES
('United States', 331893745, 'North America', 72.80),
('India', 1408044253, 'Asia', 65.20),
('Brazil', 215313498, 'South America', 56.40),
('United Kingdom', 67326569, 'Europe', 78.10),
('South Africa', 59893885, 'Africa', 51.50),
('Germany', 83190556, 'Europe', 82.50),
('Australia', 25688079, 'Oceania', 84.20),
('Japan', 125681593, 'Asia', 86.50),
('Canada', 38246108, 'North America', 81.30);

-- Insert Pandemic Cases (Calculated values satisfying DDL check total >= active + recovered + deaths)
INSERT INTO pandemic_cases (virus_id, country_id, total_cases, active_cases, recovered_cases, deaths, last_updated) VALUES
-- COVID-19 Cases
(
    (SELECT virus_id FROM viruses WHERE virus_name = 'COVID-19'),
    (SELECT country_id FROM countries WHERE country_name = 'United States'),
    103000000, 1500000, 100300000, 1200000, CURRENT_TIMESTAMP
),
(
    (SELECT virus_id FROM viruses WHERE virus_name = 'COVID-19'),
    (SELECT country_id FROM countries WHERE country_name = 'India'),
    44900000, 80000, 44290000, 530000, CURRENT_TIMESTAMP
),
(
    (SELECT virus_id FROM viruses WHERE virus_name = 'COVID-19'),
    (SELECT country_id FROM countries WHERE country_name = 'Brazil'),
    37500000, 120000, 36680000, 700000, CURRENT_TIMESTAMP
),
(
    (SELECT virus_id FROM viruses WHERE virus_name = 'COVID-19'),
    (SELECT country_id FROM countries WHERE country_name = 'Germany'),
    38400000, 60000, 38170000, 170000, CURRENT_TIMESTAMP
),
-- H1N1 Influenza Cases
(
    (SELECT virus_id FROM viruses WHERE virus_name = 'H1N1 Influenza (Swine Flu)'),
    (SELECT country_id FROM countries WHERE country_name = 'United States'),
    60800000, 5000, 60782500, 12500, CURRENT_TIMESTAMP
),
(
    (SELECT virus_id FROM viruses WHERE virus_name = 'H1N1 Influenza (Swine Flu)'),
    (SELECT country_id FROM countries WHERE country_name = 'India'),
    350000, 200, 347800, 2000, CURRENT_TIMESTAMP
),
-- Ebola Cases
(
    (SELECT virus_id FROM viruses WHERE virus_name = 'Ebola Virus Disease'),
    (SELECT country_id FROM countries WHERE country_name = 'South Africa'),
    1200, 5, 680, 515, CURRENT_TIMESTAMP
),
-- Zika Cases
(
    (SELECT virus_id FROM viruses WHERE virus_name = 'Zika Virus'),
    (SELECT country_id FROM countries WHERE country_name = 'Brazil'),
    1500000, 1500, 1498000, 500, CURRENT_TIMESTAMP
),
-- Tuberculosis Cases
(
    (SELECT virus_id FROM viruses WHERE virus_name = 'Tuberculosis'),
    (SELECT country_id FROM countries WHERE country_name = 'India'),
    2800000, 350000, 2100000, 350000, CURRENT_TIMESTAMP
),
(
    (SELECT virus_id FROM viruses WHERE virus_name = 'Tuberculosis'),
    (SELECT country_id FROM countries WHERE country_name = 'South Africa'),
    300000, 45000, 225000, 30000, CURRENT_TIMESTAMP
);

-- Insert Vaccines
INSERT INTO vaccines (vaccine_name, virus_id, effectiveness, manufacturer, doses_required) VALUES
(
    'Comirnaty (BNT162b2)', 
    (SELECT virus_id FROM viruses WHERE virus_name = 'COVID-19'), 
    95.00, 
    'Pfizer, BioNTech', 
    2
),
(
    'Spikevax (mRNA-1273)', 
    (SELECT virus_id FROM viruses WHERE virus_name = 'COVID-19'), 
    94.10, 
    'Moderna', 
    2
),
(
    'Covaxin (BBV152)', 
    (SELECT virus_id FROM viruses WHERE virus_name = 'COVID-19'), 
    77.80, 
    'Bharat Biotech', 
    2
),
(
    'Pandemrix', 
    (SELECT virus_id FROM viruses WHERE virus_name = 'H1N1 Influenza (Swine Flu)'), 
    85.00, 
    'GlaxoSmithKline', 
    1
),
(
    'Ervebo (rVSV-ZEBOV)', 
    (SELECT virus_id FROM viruses WHERE virus_name = 'Ebola Virus Disease'), 
    97.50, 
    'Merck & Co.', 
    1
),
(
    'BCG Vaccine', 
    (SELECT virus_id FROM viruses WHERE virus_name = 'Tuberculosis'), 
    80.00, 
    'Various Labs', 
    1
);

-- Insert Alerts
INSERT INTO alerts (virus_id, country_id, alert_message, risk_level) VALUES
(
    (SELECT virus_id FROM viruses WHERE virus_name = 'COVID-19'),
    (SELECT country_id FROM countries WHERE country_name = 'Brazil'),
    'Sudden increase in COVID-19 active cases in Sao Paulo region. Enhanced monitoring advised.',
    'Warning'
),
(
    (SELECT virus_id FROM viruses WHERE virus_name = 'Ebola Virus Disease'),
    (SELECT country_id FROM countries WHERE country_name = 'South Africa'),
    'New active transmission chain of Ebola detected. Isolation protocol activated.',
    'Critical'
),
(
    (SELECT virus_id FROM viruses WHERE virus_name = 'Tuberculosis'),
    (SELECT country_id FROM countries WHERE country_name = 'India'),
    'Multi-drug resistant (MDR) Tuberculosis cluster identified in northern districts.',
    'Critical'
),
(
    (SELECT virus_id FROM viruses WHERE virus_name = 'Zika Virus'),
    (SELECT country_id FROM countries WHERE country_name = 'Brazil'),
    'Seasonal increase in Aedes mosquito vectors. Rising Zika notifications reported.',
    'Info'
);

-- Insert User Bookmark
INSERT INTO bookmarks (user_id, virus_id) VALUES
(
    (SELECT id FROM users WHERE email = 'user@pandemic.gov'),
    (SELECT virus_id FROM viruses WHERE virus_name = 'COVID-19')
),
(
    (SELECT id FROM users WHERE email = 'user@pandemic.gov'),
    (SELECT virus_id FROM viruses WHERE virus_name = 'Ebola Virus Disease')
);

-- Insert Search History
INSERT INTO search_history (user_id, search_keyword) VALUES
(
    (SELECT id FROM users WHERE email = 'user@pandemic.gov'),
    'COVID-19'
),
(
    (SELECT id FROM users WHERE email = 'user@pandemic.gov'),
    'Ebola vaccine'
);
