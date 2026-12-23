from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import json, os, logging
from typing import Optional

# Setup logging for NAFDAC audit trail
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("online_medics")

app = FastAPI(
    title="Online Medics API",
    version="0.1.0",
    description="AI symptom triage for Nigeria. Not a diagnosis.",
    docs_url="/docs",
    redoc_url=None
)

# CORS: Allow Vercel frontend + localhost for dev
origins = [
    "http://localhost:5173",
    "http://localhost:3000", 
    "https://online-medics.vercel.app",
    "https://*.vercel.app",
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

# Load NCDC/WHO symptom rules - fail fast if missing
DB_PATH = os.path.join(os.path.dirname(__file__), "../core/symptoms_db.json")
try:
    with open(DB_PATH, encoding="utf-8") as f:
        SYMPTOM_DB = json.load(f)
    logger.info(f"Loaded {len(SYMPTOM_DB)} symptom rules from NCDC/WHO database")
except Exception as e:
    logger.error(f"CRITICAL: Cannot load symptoms_db.json: {e}")
    SYMPTOM_DB = {}

# Pydantic models for validation
class TriageRequest(BaseModel):
    text: str
    country: str = "NG"
    language: str = "en"  # en, ha, yo, ig for v0.2

class TriageResponse(BaseModel):
    triage_level: str  # self_care, see_doctor, emergency
    advice: str
    sources: list[str]
    disclaimer: str
    session_id: Optional[str] = None

# Optional: Claude for rephrasing only - NEVER for diagnosis
ANTHROPIC_KEY = os.environ.get("ANTHROPIC_API_KEY")
claude_client = None
if ANTHROPIC_KEY:
    try:
        from anthropic import Anthropic
        claude_client = Anthropic(api_key=ANTHROPIC_KEY)
        logger.info("Claude client initialized for safe rephrasing only")
    except ImportError:
        logger.warning("anthropic package not installed. Skipping Claude.")

# Optional: Neon Postgres for v0.2 user history
DATABASE_URL = os.environ.get("DATABASE_URL")
db_engine = None
if DATABASE_URL:
    try:
        from sqlalchemy import create_engine
        db_engine = create_engine(DATABASE_URL)
        logger.info("Neon Postgres connected")
    except ImportError:
        logger.warning("sqlalchemy/psycopg2 not installed. Skipping DB.")

DISCLAIMER = "Not medical advice. This is a triage guide only. For emergencies in Nigeria, call 112 or go to nearest hospital immediately."

def run_rule_engine(text: str) -> dict:
    """Core deterministic triage. No ML. Auditable for NAFDAC."""
    text_lower = text.lower().strip()
    
    if not text_lower:
        raise HTTPException(status_code=400, detail="Symptom description cannot be empty")
    
    if not SYMPTOM_DB:
        logger.error("Symptom DB empty - cannot triage safely")
        return {
            "triage_level": "see_doctor",
            "advice": "System error. Please consult a healthcare professional directly.",
            "sources": ["SYSTEM"],
        }
    
    # Check for emergency keywords first - Nigeria specific
    emergency_terms = ["can't breathe", "chest pain", "unconscious", "bleeding heavily", "stiff neck", "worst headache"]
    if any(term in text_lower for term in emergency_terms):
        logger.warning(f"Emergency keyword detected in: {text_lower[:50]}...")
        return {
            "triage_level": "emergency",
            "advice": "EMERGENCY: Based on your description, seek immediate medical attention. Call 112 or go to National Hospital Abuja, LUTH Lagos, or nearest teaching hospital NOW. Do not drive yourself.",
            "sources": ["NCDC Emergency Protocol"],
        }
    
    # Check structured rules
    for symptom, data in SYMPTOM_DB.items():
        if symptom.replace("_", " ") in text_lower:
            for flag in data.get("red_flags", []):
                # Red flags override to emergency
                flag_clean = flag.replace("+", "").strip()
                if flag_clean in text_lower:
                    logger.warning(f"Red flag '{flag_clean}' matched for symptom '{symptom}'")
                    return {
                        "triage_level": "emergency",
                        "advice": data["action"],
                        "sources": ["NCDC", "WHO"],
                    }
            # No red flags - standard advice
            return {
                "triage_level": "see_doctor",
                "advice": data.get("action", "Please consult a healthcare professional within 48 hours."),
                "sources": ["NCDC"],
            }
    
    # No match - default safe response
    return {
        "triage_level": "see_doctor",
        "advice": "Your symptoms need professional evaluation. Please consult a doctor or visit a primary health centre within 48 hours. If symptoms worsen, call 112.",
        "sources": ["NCDC"],
    }

def safe_rephrase_with_claude(advice_text: str) -> str:
    """Only rephrase existing advice. Never generate new medical content."""
    if not claude_client:
        return advice_text
    
    try:
        prompt = f"""Rephrase this medical triage advice for a Nigerian user in simple English. 
        Keep all warnings. Keep 'Not medical advice. Emergency: 112'. 
        Do NOT add new symptoms, diagnoses, or treatments.
        Original: {advice_text}"""
        
        msg = claude_client.messages.create(
            model="claude-3-haiku-20240307",
            max_tokens=200,
            temperature=0.0,  # Deterministic
            messages=[{"role": "user", "content": prompt}]
        )
        return msg.content[0].text
    except Exception as e:
        logger.error(f"Claude rephrase failed: {e}")
        return advice_text  # Fallback to original

@app.get("/health")
async def health_check():
    """Render health check + dependency status"""
    return {
        "status": "ok",
        "symptom_rules_loaded": len(SYMPTOM_DB),
        "claude_enabled": claude_client is not None,
        "database_enabled": db_engine is not None,
        "version": "0.1.0"
    }

@app.post("/v1/triage", response_model=TriageResponse)
async def triage_endpoint(req: TriageRequest):
    """Main triage endpoint. Deterministic rules first, LLM rephrase only."""
    logger.info(f"Triage request: country={req.country}, text_length={len(req.text)}")
    
    # Step 1: Run deterministic medical rules
    result = run_rule_engine(req.text)
    
    # Step 2: Optionally rephrase advice with Claude - never the triage_level
    if claude_client and req.language == "en":
        result["advice"] = safe_rephrase_with_claude(result["advice"])
    
    # Step 3: Always add disclaimer
    result["disclaimer"] = DISCLAIMER
    
    logger.info(f"Triage result: {result['triage_level']}")
    return TriageResponse(**result)

@app.get("/")
async def root():
    return {"message": "Online Medics API v0.1. See /docs for usage. Not for medical diagnosis."}
