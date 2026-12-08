# Smart-Perf° AI

Student Academic Performance Prediction & Analytics Platform built with **React + Vite + Tailwind CSS**, **FastAPI + scikit-learn (`RandomForestRegressor`)**, and dual **PostgreSQL (Supabase) / SQLite** persistence.

- **Repository**: [Priyansu-Sekhar/Smart-Pref](https://github.com/Priyansu-Sekhar/Smart-Pref)
- **GitHub Pages URL**: `https://priyansu-sekhar.github.io/Smart-Pref/`

---

## Architecture

```text
Smart-Perf/
├── .github/workflows/deploy-pages.yml   # GitHub Actions build & deploy for GitHub Pages
├── backend/Capstone-Project/
│   ├── app/main.py                      # FastAPI ML inference, auth & persistence API
│   ├── app/db.py                        # Dual PostgreSQL (Supabase pooler) & SQLite layer
│   ├── database/schema.sql              # Production PostgreSQL schema + RLS
│   ├── models/                          # Trained RandomForestRegressor & feature metadata
│   ├── src/test_backend.py              # API, ML & auth verification suite
│   └── requirements.txt
└── frontend/
    ├── src/                             # React 18 SPA + client-side inference fallback
    ├── vite.config.js                   # Dynamic VITE_BASE_PATH support
    └── vercel.json
```

### Key Capabilities
- **ML Score & 7-Grade Ensemble Probabilities**: Predicts continuous exam scores (`0–100`), university letter grades (`O, E, A, B, C, D, F`), and personalized academic advice from 7 student parameters (`study_hours`, `sleep_hours`, `attendance_rate`, `stress_level`, `parent_education`, `extracurricular`, `age`).
- **Dual Database Support**: Uses PostgreSQL automatically when `DATABASE_URL` is configured (with `prepare_threshold=None`, `sslmode=require`, and Row Level Security enabled for Supabase Transaction Pooler), and falls back to local SQLite (`data/auth.db`) when unset.
- **Resilient Client Fallback**: The React frontend connects to the FastAPI backend via `VITE_API_URL` and automatically falls back to client-side inference and browser storage when offline.

---

## Local Development

### 1. Backend (FastAPI)
```bash
cd "backend/Capstone-Project"
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
- Or run directly from the repository root: `python -m uvicorn app.main:app --reload --port 8000`
- Optional environment file: copy `backend/Capstone-Project/.env.example` to `.env` and set `DATABASE_URL` and `ALLOWED_ORIGINS`.
- Run backend tests:
  ```bash
  python "backend/Capstone-Project/src/test_backend.py"
  ```

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
- Open `http://localhost:5173`.
- Copy `frontend/.env.example` to `.env` if pointing to a remote `VITE_API_URL`.

---

## Production Deployment

1. **Backend (Render / Railway / Fly.io)**:
   - Root directory: `backend/Capstone-Project`
   - Build command: `pip install -r requirements.txt`
   - Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Environment variables:
     - `DATABASE_URL=<postgresql-connection-string>`
     - `ALLOWED_ORIGINS=https://priyansu-sekhar.github.io`
2. **Frontend (GitHub Pages)**:
   - Enable **Settings → Pages → Source: GitHub Actions**.
   - Set repository variable `VITE_API_URL` under **Settings → Secrets and variables → Actions → Variables** to connect the live backend.
