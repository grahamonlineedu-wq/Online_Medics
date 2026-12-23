from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import json, os

app = FastAPI(title="Online_Medics API", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

DB_PATH = os.path.join(os.path.dirname(__file__), "../core/symptoms_db.json")
with open(DB_PATH) as f: DB = json.load(f)

class Req(BaseModel): text: str; country: str = "NG"

@app.post("/v1/triage")
async def triage(req: Req):
    text = req.text.lower()
    for symptom, data in DB.items():
        if symptom.replace("_", " ") in text:
            for flag in data.get("red_flags", []):
                if flag.replace("+", "") in text:
                    return {
                        "triage_level": "emergency",
                        "advice": data["action"],
                        "sources": ["NCDC", "WHO"],
                        "disclaimer": "Not medical advice. Emergency in Nigeria: 112"
                    }
    return {
        "triage_level": "see_doctor",
        "advice": "Please consult a healthcare professional within 48hrs. Monitor for worsening symptoms.",
        "sources": ["NCDC"],
        "disclaimer": "Not medical advice. Emergency in Nigeria: 112"
    }

@app.get("/health")
async def health(): return {"status": "ok"}
