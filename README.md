# Online Medics 

**AI-powered symptom triage for Nigeria. Not a diagnosis. Emergency: 112**

[![Backend: FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Frontend: React PWA](https://img.shields.io/badge/Frontend-React_PWA-61DAFB?style=flat&logo=react)](https://react.dev/)
[![Build: Vite](https://img.shields.io/badge/Build-Vite-646CFF?style=flat&logo=vite)](https://vitejs.dev/)
[![Deploy: Render](https://img.shields.io/badge/API-Render-46E3B7?style=flat&logo=render)](https://render.com/)
[![Deploy: Vercel](https://img.shields.io/badge/App-Vercel-000000?style=flat&logo=vercel)](https://vercel.com/)
[![Language: Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat&logo=python)](https://python.org/)
[![Language: TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=flat&logo=typescript)](https://typescriptlang.org/)

### **Core Frameworks**
| Layer | Framework | Why |
| --- | --- | --- |
| **Backend API** | `FastAPI 0.115+` | Async, auto docs, type safety. Zero native deps for Termux. |
| **Frontend** | `React 18 + Vite 5` | PWA installable, instant loads, no Android SDK needed. |
| **Triage Logic** | `Pure Python + JSON rules` | NCDC/WHO guidelines. No ML to start = deterministic + auditable. |
| **Hosting** | `Render + Vercel` | Free tier, auto-CI, HTTPS, Nigeria-friendly latency. |
| **Styling** | `Inline CSS + System UI` | Zero dependencies. Medical blue `#0077B6`. Fastest. |

### **Medical Safety Stack**
1. **Disclaimer**: Every screen shows "Not medical advice. Emergency: 112"
2. **Rules Engine**: `server/core/symptoms_db.json` based on NCDC 2025 + WHO Pocket Book
3. **Triage Levels**: `self_care` / `see_doctor` / `emergency` only. Never diagnosis.
4. **Data**: No PII stored in v0.1. NDP Act compliant by design.

### **Dev Setup — Termux friendly**
```bash
# Backend
cd server && python -m venv venv && source venv/bin/activate
pip install -r requirements.txt && uvicorn api.main:app --reload

# Frontend  
cd app && npm install && npm run dev
### **Step 2: Add GitHub topics + git tag for versioning**

```bash
cd ~/online_medics

# 1. Git tag for v0.1 release
git tag -a v0.1.0 -m "v0.1.0: PWA + FastAPI triage engine for Nigeria. Pure Python, no native builds."
git push origin v0.1.0

# 2. Add topics via gh CLI if you have it, else do on GitHub web
# Go to github.com/grahamon1ineedu-wq/Online_Medics → About ⚙️ → Topics: 
