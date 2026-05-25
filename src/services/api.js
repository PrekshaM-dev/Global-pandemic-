import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// High-fidelity fallback mock data when FastAPI backend is offline
const MOCK_DATA = {
  viruses: [
    {
      virus_id: "c01a938c-8c43-4e4b-9721-3a056a2e4bbf",
      virus_name: "COVID-19",
      virus_type: "RNA Coronavirus",
      symptoms: "Fever, Dry Cough, Fatigue, Loss of Taste or Smell, Shortness of Breath",
      spread_method: "Airborne (Respiratory Droplets)",
      severity_level: "Critical",
      prevention_methods: "Mask wearing, Social distancing, Vaccination, Hand hygiene, Quarantine",
      first_detected: "2019-12-01",
      description: "Severe acute respiratory syndrome coronavirus 2 (SARS-CoV-2) is the strain of coronavirus that causes COVID-19, which triggered a global pandemic."
    },
    {
      virus_id: "d02b938c-9d43-4e4b-9721-3b056a2e4cc0",
      virus_name: "H1N1 Influenza (Swine Flu)",
      virus_type: "RNA Orthomyxovirus",
      symptoms: "Fever, Cough, Sore Throat, Body Aches, Headache, Chills, Fatigue",
      spread_method: "Airborne (Droplets and Aerosols)",
      severity_level: "High",
      prevention_methods: "Annual flu vaccine, Wash hands frequently, Avoid touching face, Cover coughs",
      first_detected: "2009-04-12",
      description: "A subtype of Influenza A virus that caused the 2009 flu pandemic, spreading rapidly across the globe."
    },
    {
      virus_id: "e03c938c-0e43-4e4b-9721-3c056a2e4dd1",
      virus_name: "Ebola Virus Disease",
      virus_type: "Filovirus",
      symptoms: "Fever, Severe Headache, Muscle Pain, Weakness, Fatigue, Diarrhea, Vomiting, Unexplained Bleeding",
      spread_method: "Direct Contact (Body Fluids)",
      severity_level: "Critical",
      prevention_methods: "Avoid contact with blood/body fluids of infected, Avoid contact with bats/monkeys, Hand hygiene, Safe burials",
      first_detected: "1976-06-26",
      description: "A highly severe disease caused by Ebola virus, often fatal if untreated, native to parts of Central and West Africa."
    },
    {
      virus_id: "f04d938c-1f43-4e4b-9721-3d056a2e4ee2",
      virus_name: "Zika Virus",
      virus_type: "Flavivirus",
      symptoms: "Fever, Rash, Conjunctivitis, Muscle and Joint Pain, Malaise, Headache",
      spread_method: "Vector-borne (Aedes Mosquitoes)",
      severity_level: "Medium",
      prevention_methods: "Mosquito repellent, Protective clothing, Mosquito control nets, Safe sex practices",
      first_detected: "1947-04-15",
      description: "Spread primarily by Aedes mosquitoes. Can cause microcephaly and other birth defects in infants when mothers are infected during pregnancy."
    },
    {
      virus_id: "a05e938c-2a43-4e4b-9721-3e056a2e4ff3",
      virus_name: "Tuberculosis",
      virus_type: "Mycobacterium (Bacterial)",
      symptoms: "Persistent Cough (sometimes with blood), Chest Pain, Weight Loss, Fatigue, Fever, Night Sweats",
      spread_method: "Airborne (Aerosols from coughing)",
      severity_level: "High",
      prevention_methods: "BCG vaccine, Good ventilation, Cough etiquette, Immediate treatment of active cases",
      first_detected: "1882-03-24",
      description: "A serious infectious disease caused by Mycobacterium tuberculosis that primarily affects the lungs."
    },
    {
      virus_id: "b06f938c-3b43-4e4b-9721-3f056a2e50a4",
      virus_name: "Dengue Fever",
      virus_type: "Flavivirus",
      symptoms: "High Fever, Severe Headache, Pain behind the eyes, Joint and Muscle pain, Rash, Mild Bleeding",
      spread_method: "Vector-borne (Aedes Mosquitoes)",
      severity_level: "Medium",
      prevention_methods: "Eliminate standing water, Use insect repellent, Install window screens, Wear long sleeves",
      first_detected: "1779-11-20",
      description: "A mosquito-borne viral disease that is widely distributed in tropical and subtropical regions."
    }
  ],

  countries: [
    { country_id: "aa11a22b-33c4-4d5e-66f7-888888888881", country_name: "United States", population: 331893745, continent: "North America", healthcare_index: 72.80 },
    { country_id: "bb11a22b-33c4-4d5e-66f7-888888888882", country_name: "India", population: 1408044253, continent: "Asia", healthcare_index: 65.20 },
    { country_id: "cc11a22b-33c4-4d5e-66f7-888888888883", country_name: "Brazil", population: 215313498, continent: "South America", healthcare_index: 56.40 },
    { country_id: "dd11a22b-33c4-4d5e-66f7-888888888884", country_name: "United Kingdom", population: 67326569, continent: "Europe", healthcare_index: 78.10 },
    { country_id: "ee11a22b-33c4-4d5e-66f7-888888888885", country_name: "South Africa", population: 59893885, continent: "Africa", healthcare_index: 51.50 },
    { country_id: "ff11a22b-33c4-4d5e-66f7-888888888886", country_name: "Germany", population: 83190556, continent: "Europe", healthcare_index: 82.50 },
    { country_id: "1111a22b-33c4-4d5e-66f7-888888888887", country_name: "Australia", population: 25688079, continent: "Oceania", healthcare_index: 84.20 },
    { country_id: "2222a22b-33c4-4d5e-66f7-888888888888", country_name: "Japan", population: 125681593, continent: "Asia", healthcare_index: 86.50 },
    { country_id: "3333a22b-33c4-4d5e-66f7-888888888889", country_name: "Canada", population: 38246108, continent: "North America", healthcare_index: 81.30 }
  ],

  cases: [
    { case_id: "c-us-cov", virus_id: "c01a938c-8c43-4e4b-9721-3a056a2e4bbf", country_id: "aa11a22b-33c4-4d5e-66f7-888888888881", virus_name: "COVID-19", country_name: "United States", total_cases: 103000000, active_cases: 1500000, recovered_cases: 100300000, deaths: 1200000, last_updated: new Date().toISOString() },
    { case_id: "c-in-cov", virus_id: "c01a938c-8c43-4e4b-9721-3a056a2e4bbf", country_id: "bb11a22b-33c4-4d5e-66f7-888888888882", virus_name: "COVID-19", country_name: "India", total_cases: 44900000, active_cases: 80000, recovered_cases: 44290000, deaths: 530000, last_updated: new Date().toISOString() },
    { case_id: "c-br-cov", virus_id: "c01a938c-8c43-4e4b-9721-3a056a2e4bbf", country_id: "cc11a22b-33c4-4d5e-66f7-888888888883", virus_name: "COVID-19", country_name: "Brazil", total_cases: 37500000, active_cases: 120000, recovered_cases: 36680000, deaths: 700000, last_updated: new Date().toISOString() },
    { case_id: "c-ge-cov", virus_id: "c01a938c-8c43-4e4b-9721-3a056a2e4bbf", country_id: "ff11a22b-33c4-4d5e-66f7-888888888886", virus_name: "COVID-19", country_name: "Germany", total_cases: 38400000, active_cases: 60000, recovered_cases: 38170000, deaths: 170000, last_updated: new Date().toISOString() },
    { case_id: "c-us-flu", virus_id: "d02b938c-9d43-4e4b-9721-3b056a2e4cc0", country_id: "aa11a22b-33c4-4d5e-66f7-888888888881", virus_name: "H1N1 Influenza (Swine Flu)", country_name: "United States", total_cases: 60800000, active_cases: 5000, recovered_cases: 60782500, deaths: 12500, last_updated: new Date().toISOString() },
    { case_id: "c-in-flu", virus_id: "d02b938c-9d43-4e4b-9721-3b056a2e4cc0", country_id: "bb11a22b-33c4-4d5e-66f7-888888888882", virus_name: "H1N1 Influenza (Swine Flu)", country_name: "India", total_cases: 350000, active_cases: 200, recovered_cases: 347800, deaths: 2000, last_updated: new Date().toISOString() },
    { case_id: "c-sa-ebo", virus_id: "e03c938c-0e43-4e4b-9721-3c056a2e4dd1", country_id: "ee11a22b-33c4-4d5e-66f7-888888888885", virus_name: "Ebola Virus Disease", country_name: "South Africa", total_cases: 1200, active_cases: 5, recovered_cases: 680, deaths: 515, last_updated: new Date().toISOString() },
    { case_id: "c-br-zik", virus_id: "f04d938c-1f43-4e4b-9721-3d056a2e4ee2", country_id: "cc11a22b-33c4-4d5e-66f7-888888888883", virus_name: "Zika Virus", country_name: "Brazil", total_cases: 1500000, active_cases: 1500, recovered_cases: 1498000, deaths: 500, last_updated: new Date().toISOString() },
    { case_id: "c-in-tb", virus_id: "a05e938c-2a43-4e4b-9721-3e056a2e4ff3", country_id: "bb11a22b-33c4-4d5e-66f7-888888888882", virus_name: "Tuberculosis", country_name: "India", total_cases: 2800000, active_cases: 350000, recovered_cases: 2100000, deaths: 350000, last_updated: new Date().toISOString() },
    { case_id: "c-sa-tb", virus_id: "a05e938c-2a43-4e4b-9721-3e056a2e4ff3", country_id: "ee11a22b-33c4-4d5e-66f7-888888888885", virus_name: "Tuberculosis", country_name: "South Africa", total_cases: 300000, active_cases: 45000, recovered_cases: 225000, deaths: 30000, last_updated: new Date().toISOString() }
  ],

  vaccines: [
    { vaccine_id: "vac-1", vaccine_name: "Comirnaty (BNT162b2)", virus_id: "c01a938c-8c43-4e4b-9721-3a056a2e4bbf", effectiveness: 95.00, manufacturer: "Pfizer, BioNTech", doses_required: 2 },
    { vaccine_id: "vac-2", vaccine_name: "Spikevax (mRNA-1273)", virus_id: "c01a938c-8c43-4e4b-9721-3a056a2e4bbf", effectiveness: 94.10, manufacturer: "Moderna", doses_required: 2 },
    { vaccine_id: "vac-3", vaccine_name: "Pandemrix", virus_id: "d02b938c-9d43-4e4b-9721-3b056a2e4cc0", effectiveness: 85.00, manufacturer: "GlaxoSmithKline", doses_required: 1 },
    { vaccine_id: "vac-4", vaccine_name: "Ervebo (rVSV-ZEBOV)", virus_id: "e03c938c-0e43-4e4b-9721-3c056a2e4dd1", effectiveness: 97.50, manufacturer: "Merck & Co.", doses_required: 1 },
    { vaccine_id: "vac-5", vaccine_name: "BCG Vaccine", virus_id: "a05e938c-2a43-4e4b-9721-3e056a2e4ff3", effectiveness: 80.00, manufacturer: "Various Labs", doses_required: 1 }
  ],

  alerts: [
    { alert_id: "a-1", virus_id: "c01a938c-8c43-4e4b-9721-3a056a2e4bbf", country_id: "cc11a22b-33c4-4d5e-66f7-888888888883", virus_name: "COVID-19", country_name: "Brazil", alert_message: "Sudden increase in COVID-19 active cases in Sao Paulo region. Enhanced monitoring advised.", risk_level: "Warning", created_at: new Date().toISOString() },
    { alert_id: "a-2", virus_id: "e03c938c-0e43-4e4b-9721-3c056a2e4dd1", country_id: "ee11a22b-33c4-4d5e-66f7-888888888885", virus_name: "Ebola Virus Disease", country_name: "South Africa", alert_message: "New active transmission chain of Ebola detected. Isolation protocol activated.", risk_level: "Critical", created_at: new Date().toISOString() },
    { alert_id: "a-3", virus_id: "a05e938c-2a43-4e4b-9721-3e056a2e4ff3", country_id: "bb11a22b-33c4-4d5e-66f7-888888888882", virus_name: "Tuberculosis", country_name: "India", alert_message: "Multi-drug resistant (MDR) Tuberculosis cluster identified in northern districts.", risk_level: "Critical", created_at: new Date().toISOString() },
    { alert_id: "a-4", virus_id: "f04d938c-1f43-4e4b-9721-3d056a2e4ee2", country_id: "cc11a22b-33c4-4d5e-66f7-888888888883", virus_name: "Zika Virus", country_name: "Brazil", alert_message: "Seasonal increase in Aedes mosquito vectors. Rising Zika notifications reported.", risk_level: "Info", created_at: new Date().toISOString() }
  ],

  globalAnalytics: {
    global_totals: { total_cases: 247351200, active_cases: 2121710, recovered_cases: 242631780, deaths: 2597715 },
    recovery_ratio: 98.09,
    death_ratio: 1.05,
    continents: {
      "North America": { total_cases: 163800000, active_cases: 1505000, recovered_cases: 161082500, deaths: 1212500 },
      "Asia": { total_cases: 48050000, active_cases: 430200, recovered_cases: 46737800, deaths: 882000 },
      "South America": { total_cases: 39000000, active_cases: 121500, recovered_cases: 38178000, deaths: 700500 },
      "Africa": { total_cases: 301200, active_cases: 45005, recovered_cases: 225680, deaths: 30515 }
    },
    top_countries: [
      { country_name: "United States", total_cases: 163800000, deaths: 1212500, recovered_cases: 161082500 },
      { country_name: "India", total_cases: 48050000, deaths: 882000, recovered_cases: 46737800 },
      { country_name: "Brazil", total_cases: 39000000, deaths: 700500, recovered_cases: 38178000 },
      { country_name: "Germany", total_cases: 38400000, deaths: 170000, recovered_cases: 38170000 },
      { country_name: "South Africa", total_cases: 301200, deaths: 30515, recovered_cases: 225680 }
    ],
    dangerous_viruses: [
      { virus_name: "COVID-19", severity: "Critical", total_cases: 223800000, deaths: 2600000, mortality_rate: 1.16 },
      { virus_name: "H1N1 Influenza (Swine Flu)", severity: "High", total_cases: 61150000, deaths: 14500, mortality_rate: 0.02 },
      { virus_name: "Tuberculosis", severity: "High", total_cases: 3100000, deaths: 380000, mortality_rate: 12.26 },
      { virus_name: "Zika Virus", severity: "Medium", total_cases: 1500000, deaths: 500, mortality_rate: 0.03 },
      { virus_name: "Ebola Virus Disease", severity: "Critical", total_cases: 1200, deaths: 515, mortality_rate: 42.92 }
    ]
  },

  trends: [
    { month: "Jan", total_cases: 180000000, active_cases: 27800000, recovered: 150000000, deaths: 2200000 },
    { month: "Feb", total_cases: 189000000, active_cases: 30100000, recovered: 156800000, deaths: 2100000 },
    { month: "Mar", total_cases: 201000000, active_cases: 34500000, recovered: 164200000, deaths: 2300000 },
    { month: "Apr", total_cases: 208000000, active_cases: 31800000, recovered: 173900000, deaths: 2300000 },
    { month: "May", total_cases: 215000000, active_cases: 29000000, recovered: 183600000, deaths: 2400000 },
    { month: "Jun", total_cases: 222000000, active_cases: 26200000, recovered: 193300000, deaths: 2500000 },
    { month: "Jul", total_cases: 230000000, active_cases: 24500000, recovered: 203000000, deaths: 2500000 },
    { month: "Aug", total_cases: 235000000, active_cases: 21400000, recovered: 211000000, deaths: 2600000 },
    { month: "Sep", total_cases: 239000000, active_cases: 18700000, recovered: 217700000, deaths: 2600000 },
    { month: "Oct", total_cases: 242000000, active_cases: 14600000, recovered: 224800000, deaths: 2600000 },
    { month: "Nov", total_cases: 245000000, active_cases: 10400000, recovered: 232000000, deaths: 2600000 },
    { month: "Dec", total_cases: 247351200, active_cases: 2121710, recovered_cases: 242631780, deaths: 2597715 }
  ],

  predictions: [
    { virus_name: "COVID-19", country_name: "India", risk_score: 93.5, probability: "Critical", projected_weekly_growth: 13500, healthcare_score: 65.2, recommendation: "Increase stock of therapeutics for COVID-19 and strengthen boundary screenings in India." },
    { virus_name: "Ebola Virus Disease", country_name: "South Africa", risk_score: 87.2, probability: "Critical", projected_weekly_growth: 45, healthcare_score: 51.5, recommendation: "Increase stock of therapeutics for Ebola Virus Disease and strengthen boundary screenings in South Africa." },
    { virus_name: "Tuberculosis", country_name: "India", risk_score: 82.1, probability: "Critical", projected_weekly_growth: 3200, healthcare_score: 65.2, recommendation: "Increase stock of therapeutics for Tuberculosis and strengthen boundary screenings in India." },
    { virus_name: "COVID-19", country_name: "Brazil", risk_score: 81.3, probability: "Critical", projected_weekly_growth: 4200, healthcare_score: 56.4, recommendation: "Increase stock of therapeutics for COVID-19 and strengthen boundary screenings in Brazil." },
    { virus_name: "H1N1 Influenza (Swine Flu)", country_name: "South Africa", risk_score: 79.5, probability: "Critical", projected_weekly_growth: 1200, healthcare_score: 51.5, recommendation: "Increase stock of therapeutics for H1N1 Influenza (Swine Flu) and strengthen boundary screenings in South Africa." },
    { virus_name: "Tuberculosis", country_name: "South Africa", risk_score: 78.4, probability: "Critical", projected_weekly_growth: 980, healthcare_score: 51.5, recommendation: "Increase stock of therapeutics for Tuberculosis and strengthen boundary screenings in South Africa." },
    { virus_name: "Dengue Fever", country_name: "India", risk_score: 73.2, probability: "High", projected_weekly_growth: 4500, healthcare_score: 65.2, recommendation: "Increase stock of therapeutics for Dengue Fever and strengthen boundary screenings in India." },
    { virus_name: "Zika Virus", country_name: "Brazil", risk_score: 68.7, probability: "High", projected_weekly_growth: 2100, healthcare_score: 56.4, recommendation: "Increase stock of therapeutics for Zika Virus and strengthen boundary screenings in Brazil." }
  ]
};

// Error wrapper that switches to high-fidelity mock data if api backend is offline
const handleRequest = async (apiCall, fallbackData) => {
  try {
    const response = await apiCall();
    return response.data;
  } catch (error) {
    if (!error.response) {
      console.warn("⚡ [API Fallback] Backend server is offline. Serving client-side mock data.", error);
      return fallbackData;
    }
    throw error;
  }
};

// API Services object
export const apiService = {
  // Authentication
  login: async (credentials) => {
    try {
      const res = await api.post('/api/login', credentials);
      return res.data;
    } catch (error) {
      if (!error.response) {
        console.warn("⚡ [API Fallback] Backend offline. Authenticating local mock admin/user.");
        const isadmin = credentials.email.includes('admin');
        const mockUser = {
          id: isadmin ? "e63a8da4-10b2-4d2c-80a5-fb7c9c0b1156" : "fb50d03b-d5bb-41a9-b3a6-896898deca27",
          name: isadmin ? "System Administrator (Offline Mode)" : "John Doe (Offline Mode)",
          email: credentials.email,
          role: isadmin ? "admin" : "user",
          created_at: new Date().toISOString()
        };
        return {
          access_token: "mock-jwt-token-string-xyz",
          token_type: "bearer",
          user: mockUser
        };
      }
      throw error;
    }
  },
  
  register: async (details) => {
    try {
      const res = await api.post('/api/register', details);
      return res.data;
    } catch (error) {
      if (!error.response) {
        return {
          id: Math.random().toString(36).substr(2, 9),
          name: details.name,
          email: details.email,
          role: details.role || 'user',
          created_at: new Date().toISOString()
        };
      }
      throw error;
    }
  },

  getMe: async () => {
    try {
      const res = await api.get('/api/me');
      return res.data;
    } catch (error) {
      if (!error.response) {
        return JSON.parse(localStorage.getItem('user')) || null;
      }
      throw error;
    }
  },

  // Viruses API
  getViruses: (search) => {
    let list = MOCK_DATA.viruses;
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(v => v.virus_name.toLowerCase().includes(s) || v.virus_type.toLowerCase().includes(s));
    }
    return handleRequest(() => api.get('/api/viruses', { params: { search } }), list);
  },

  getVirusDetail: (id) => {
    const virus = MOCK_DATA.viruses.find(v => v.virus_id === id) || MOCK_DATA.viruses[0];
    const vaccines = MOCK_DATA.vaccines.filter(vac => vac.virus_id === id);
    const affected = MOCK_DATA.cases.filter(c => c.virus_id === id);
    
    let totals = { total_cases: 0, active_cases: 0, recovered_cases: 0, deaths: 0, countries_affected: affected.length };
    affected.forEach(c => {
      totals.total_cases += c.total_cases;
      totals.active_cases += c.active_cases;
      totals.recovered_cases += c.recovered_cases;
      totals.deaths += c.deaths;
    });

    const fallback = { virus, vaccines, cases_summary: totals };
    return handleRequest(() => api.get(`/api/viruses/${id}`), fallback);
  },

  createVirus: async (data) => {
    try {
      const res = await api.post('/api/viruses', data);
      return res.data;
    } catch (error) {
      if (!error.response) {
        const newVirus = { virus_id: Math.random().toString(), ...data };
        MOCK_DATA.viruses.push(newVirus);
        return newVirus;
      }
      throw error;
    }
  },

  updateVirus: async (id, data) => {
    try {
      const res = await api.put(`/api/viruses/${id}`, data);
      return res.data;
    } catch (error) {
      if (!error.response) {
        const idx = MOCK_DATA.viruses.findIndex(v => v.virus_id === id);
        if (idx !== -1) {
          MOCK_DATA.viruses[idx] = { virus_id: id, ...data };
          return MOCK_DATA.viruses[idx];
        }
        return { virus_id: id, ...data };
      }
      throw error;
    }
  },

  deleteVirus: async (id) => {
    try {
      const res = await api.delete(`/api/viruses/${id}`);
      return res.data;
    } catch (error) {
      if (!error.response) {
        MOCK_DATA.viruses = MOCK_DATA.viruses.filter(v => v.virus_id !== id);
        return { status: "success", message: "Virus deleted" };
      }
      throw error;
    }
  },

  // Countries API
  getCountries: (search) => {
    let list = MOCK_DATA.countries;
    if (search) {
      const s = search.toLowerCase();
      list = list.filter(c => c.country_name.toLowerCase().includes(s));
    }
    return handleRequest(() => api.get('/api/countries', { params: { search } }), list);
  },

  getCountryDetail: (id) => {
    const country = MOCK_DATA.countries.find(c => c.country_id === id) || MOCK_DATA.countries[0];
    const cases = MOCK_DATA.cases.filter(c => c.country_id === id);
    const fallback = { country, cases };
    return handleRequest(() => api.get(`/api/countries/${id}`), fallback);
  },

  createCountry: async (data) => {
    try {
      const res = await api.post('/api/countries', data);
      return res.data;
    } catch (error) {
      if (!error.response) {
        const newCountry = { country_id: Math.random().toString(), ...data };
        MOCK_DATA.countries.push(newCountry);
        return newCountry;
      }
      throw error;
    }
  },

  updateCountry: async (id, data) => {
    try {
      const res = await api.put(`/api/countries/${id}`, data);
      return res.data;
    } catch (error) {
      if (!error.response) {
        const idx = MOCK_DATA.countries.findIndex(c => c.country_id === id);
        if (idx !== -1) {
          MOCK_DATA.countries[idx] = { country_id: id, ...data };
          return MOCK_DATA.countries[idx];
        }
        return { country_id: id, ...data };
      }
      throw error;
    }
  },

  deleteCountry: async (id) => {
    try {
      const res = await api.delete(`/api/countries/${id}`);
      return res.data;
    } catch (error) {
      if (!error.response) {
        MOCK_DATA.countries = MOCK_DATA.countries.filter(c => c.country_id !== id);
        return { status: "success", message: "Country deleted" };
      }
      throw error;
    }
  },

  // Cases API
  getCases: (virus_id, country_id) => {
    let list = MOCK_DATA.cases;
    if (virus_id) list = list.filter(c => c.virus_id === virus_id);
    if (country_id) list = list.filter(c => c.country_id === country_id);
    return handleRequest(() => api.get('/api/cases', { params: { virus_id, country_id } }), list);
  },

  createCase: async (data) => {
    try {
      const res = await api.post('/api/cases', data);
      return res.data;
    } catch (error) {
      if (!error.response) {
        const v = MOCK_DATA.viruses.find(vr => vr.virus_id === data.virus_id);
        const c = MOCK_DATA.countries.find(ct => ct.country_id === data.country_id);
        const idx = MOCK_DATA.cases.findIndex(cs => cs.virus_id === data.virus_id && cs.country_id === data.country_id);
        
        const caseRecord = {
          case_id: idx !== -1 ? MOCK_DATA.cases[idx].case_id : Math.random().toString(),
          virus_name: v ? v.virus_name : 'Unknown',
          country_name: c ? c.country_name : 'Unknown',
          last_updated: new Date().toISOString(),
          ...data
        };

        if (idx !== -1) {
          MOCK_DATA.cases[idx] = caseRecord;
        } else {
          MOCK_DATA.cases.push(caseRecord);
        }
        return caseRecord;
      }
      throw error;
    }
  },

  updateCase: async (id, data) => {
    try {
      const res = await api.put(`/api/cases/${id}`, data);
      return res.data;
    } catch (error) {
      if (!error.response) {
        const idx = MOCK_DATA.cases.findIndex(c => c.case_id === id);
        if (idx !== -1) {
          const v = MOCK_DATA.viruses.find(vr => vr.virus_id === data.virus_id);
          const c = MOCK_DATA.countries.find(ct => ct.country_id === data.country_id);
          MOCK_DATA.cases[idx] = {
            case_id: id,
            virus_name: v ? v.virus_name : 'Unknown',
            country_name: c ? c.country_name : 'Unknown',
            last_updated: new Date().toISOString(),
            ...data
          };
          return MOCK_DATA.cases[idx];
        }
        return { case_id: id, ...data };
      }
      throw error;
    }
  },

  deleteCase: async (id) => {
    try {
      const res = await api.delete(`/api/cases/${id}`);
      return res.data;
    } catch (error) {
      if (!error.response) {
        MOCK_DATA.cases = MOCK_DATA.cases.filter(c => c.case_id !== id);
        return { status: "success", message: "Case deleted" };
      }
      throw error;
    }
  },

  // Alerts API
  getAlerts: () => {
    return handleRequest(() => api.get('/api/alerts'), MOCK_DATA.alerts);
  },

  createAlert: async (data) => {
    try {
      const res = await api.post('/api/alerts', data);
      return res.data;
    } catch (error) {
      if (!error.response) {
        const v = MOCK_DATA.viruses.find(vr => vr.virus_id === data.virus_id);
        const c = MOCK_DATA.countries.find(ct => ct.country_id === data.country_id);
        const newAlert = {
          alert_id: Math.random().toString(),
          virus_name: v ? v.virus_name : 'Unknown',
          country_name: c ? c.country_name : 'Unknown',
          created_at: new Date().toISOString(),
          ...data
        };
        MOCK_DATA.alerts.unshift(newAlert);
        return newAlert;
      }
      throw error;
    }
  },

  deleteAlert: async (id) => {
    try {
      const res = await api.delete(`/api/alerts/${id}`);
      return res.data;
    } catch (error) {
      if (!error.response) {
        MOCK_DATA.alerts = MOCK_DATA.alerts.filter(a => a.alert_id !== id);
        return { status: "success", message: "Alert deleted" };
      }
      throw error;
    }
  },

  // Analytics API
  getGlobalAnalytics: () => {
    return handleRequest(() => api.get('/api/analytics/global'), MOCK_DATA.globalAnalytics);
  },

  getTrends: () => {
    return handleRequest(() => api.get('/api/analytics/trends'), MOCK_DATA.trends);
  },

  getPredictions: () => {
    return handleRequest(() => api.get('/api/analytics/predictions'), MOCK_DATA.predictions);
  },

  // Search History
  getSearchHistory: () => {
    const list = JSON.parse(localStorage.getItem('search_history')) || [];
    return handleRequest(() => api.get('/api/history'), list);
  },

  addSearchHistory: async (keyword) => {
    try {
      const res = await api.post(`/api/history?keyword=${encodeURIComponent(keyword)}`);
      return res.data;
    } catch (error) {
      if (!error.response) {
        const list = JSON.parse(localStorage.getItem('search_history')) || [];
        const newSearch = {
          search_id: Math.random().toString(),
          search_keyword: keyword,
          searched_at: new Date().toISOString()
        };
        list.unshift(newSearch);
        localStorage.setItem('search_history', JSON.stringify(list));
        return { status: "success", search: newSearch };
      }
      throw error;
    }
  },

  // Bookmarks
  getBookmarks: () => {
    const list = JSON.parse(localStorage.getItem('bookmarks')) || [];
    return handleRequest(() => api.get('/api/bookmarks'), list);
  },

  addBookmark: async (virus_id) => {
    try {
      const res = await api.post(`/api/bookmarks?virus_id=${virus_id}`);
      return res.data;
    } catch (error) {
      if (!error.response) {
        const list = JSON.parse(localStorage.getItem('bookmarks')) || [];
        if (!list.some(b => b.virus_id === virus_id)) {
          const v = MOCK_DATA.viruses.find(vr => vr.virus_id === virus_id);
          const newB = {
            bookmark_id: Math.random().toString(),
            virus_id,
            virus_name: v ? v.virus_name : 'Unknown',
            created_at: new Date().toISOString()
          };
          list.push(newB);
          localStorage.setItem('bookmarks', JSON.stringify(list));
        }
        return { status: "success" };
      }
      throw error;
    }
  },

  removeBookmark: async (virus_id) => {
    try {
      const res = await api.delete(`/api/bookmarks/${virus_id}`);
      return res.data;
    } catch (error) {
      if (!error.response) {
        let list = JSON.parse(localStorage.getItem('bookmarks')) || [];
        list = list.filter(b => b.virus_id !== virus_id);
        localStorage.setItem('bookmarks', JSON.stringify(list));
        return { status: "success", message: "Bookmark removed" };
      }
      throw error;
    }
  }
};

export default api;
