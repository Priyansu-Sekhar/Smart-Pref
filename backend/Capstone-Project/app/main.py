"""
main.py — FastAPI Backend for Smart-Perf Student Performance Prediction & Auth
==============================================================================
Run with:  uvicorn main:app --reload --port 8000

Endpoints:
  GET  /               → Health check
  GET  /info           → Model & feature info
  POST /predict        → Predict score + 7-grade ensemble probabilities
  POST /auth/register  → Register a new student account
  POST /auth/login     → Authenticate and issue a bearer session token
  POST /auth/logout    → Revoke active session token
  GET  /auth/me        → Fetch current authenticated student profile
  PUT  /auth/profile   → Update authenticated student profile
  PUT  /auth/password  → Change authenticated student password
"""

import hashlib
import hmac
import json
import math
import os
import secrets
from datetime import datetime, timedelta, timezone
from typing import Any, Optional

import joblib
import numpy as np
import pandas as pd
from fastapi import Depends, FastAPI, Header, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error

try:
    from db import get_backend_name, get_db, init_db
except ImportError:
    from .db import get_backend_name, get_db, init_db

GRADE_LABELS = ["O", "E", "A", "B", "C", "D", "F"]
MODEL_R2_SCORE = 0.931
SESSION_TTL_DAYS = 7

# ─────────────────────────────────────────────────────
# 1. Create FastAPI app
# ─────────────────────────────────────────────────────
app = FastAPI(
    title="Smart-Perf Student Performance Prediction API",
    description="Predict student score and 7-grade university tier probabilities with student account auth",
    version="1.2.0",
)

# ─────────────────────────────────────────────────────
# 2. Enable CORS (configurable via ALLOWED_ORIGINS env var)
# ─────────────────────────────────────────────────────
raw_origins = os.getenv(
    "ALLOWED_ORIGINS",
    "https://priyansu-sekhar.github.io,http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://localhost:3000",
)
allowed_origins = [origin.strip() for origin in raw_origins.split(",") if origin.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$|^https://(smart-p[a-zA-Z0-9-]*\.vercel\.app|priyansu-sekhar\.github\.io)$",
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────────────
# 3. Load trained model & feature metadata at startup
# ─────────────────────────────────────────────────────
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MODELS_DIR = os.path.join(BASE_DIR, "models")
PROCESSED_CSV_PATH = os.path.join(BASE_DIR, "data", "processed", "student_data_clean.csv")

try:
    reg_model = joblib.load(os.path.join(MODELS_DIR, "regression_model.pkl"))
    feat_info = joblib.load(os.path.join(MODELS_DIR, "feature_info.pkl"))
    FEATURES = feat_info["features"]
except Exception as e:
    print(f"❌ Error loading models: {e}")
    raise


def _normalize_profile_vectors(row_dict: dict, score_val: float) -> list[int]:
    study_pct = round(min(100, max(10, (float(row_dict.get("Study_Hours_Per_Day", 5)) / 10.0) * 100)))
    score_pct = round(min(100, max(10, float(score_val))))
    attend_pct = round(min(100, max(10, float(row_dict.get("Attendance_Rate", 80)))))
    sleep_pct = round(min(100, max(10, (float(row_dict.get("Sleep_Hours_Per_Day", 7)) / 9.0) * 100)))
    calm_pct = round(min(100, max(10, ((11.0 - float(row_dict.get("Stress_Level", 5))) / 10.0) * 100)))
    support_pct = round(min(100, max(25, ((float(row_dict.get("Parent_Education", 1)) + 1.0) / 4.0) * 100)))
    extra_pct = round(min(100, max(15, float(row_dict.get("Extracurricular_Activities", 0)) * 55 + 30)))
    consistency_pct = round((study_pct + attend_pct) / 2)
    return [study_pct, score_pct, attend_pct, sleep_pct, consistency_pct, calm_pct, support_pct, extra_pct]


def _build_model_analytics() -> dict:
    """Compute live analytics metrics from regression_model.pkl and processed training dataset."""
    importances = {}
    if hasattr(reg_model, "feature_importances_"):
        for feat, imp in zip(FEATURES, reg_model.feature_importances_):
            importances[feat] = round(float(imp) * 100, 2)

    df = pd.read_csv(PROCESSED_CSV_PATH)
    x_all = df[FEATURES]
    y_true = df[feat_info["regression_target"]]
    preds = np.clip(reg_model.predict(x_all), 0.0, 100.0)

    r2 = round(float(r2_score(y_true, preds)), 3)
    mae = round(float(mean_absolute_error(y_true, preds)), 2)
    rmse = round(float(root_mean_squared_error(y_true, preds)), 2)

    grade_counts = {g: 0 for g in GRADE_LABELS}
    for s in preds:
        g, _, _ = _classify_score(float(s))
        grade_counts[g] += 1

    correlations = {col: round(float(df[col].corr(y_true)), 3) for col in FEATURES}

    low_stress_mean = round(float(preds[df["Stress_Level"] <= 3].mean()), 1)
    high_stress_mean = round(float(preds[df["Stress_Level"] >= 7].mean()), 1)

    med_row = x_all.median().to_dict()
    curve = []
    for hrs in [1, 2, 4, 6, 8, 10, 12]:
        row = dict(med_row)
        row["Study_Hours_Per_Day"] = float(hrs)
        sc = round(float(np.clip(reg_model.predict(pd.DataFrame([row]))[0], 0.0, 100.0)), 1)
        curve.append({"study_hours": hrs, "predicted_score": sc})

    honors_thresh = float(np.percentile(preds, 90))
    honors_mask = preds >= honors_thresh
    honors_means = {c: float(df.loc[honors_mask, c].mean()) for c in FEATURES}
    cohort_means = {c: float(df[c].mean()) for c in FEATURES}

    return {
        "model_metrics": {
            "model_type": type(reg_model).__name__,
            "n_estimators": int(getattr(reg_model, "n_estimators", 100)),
            "sample_count": int(len(df)),
            "r2": r2,
            "mae": mae,
            "rmse": rmse,
        },
        "feature_importances": importances,
        "correlations": correlations,
        "grade_distribution": grade_counts,
        "study_sensitivity_curve": curve,
        "cohort_stats": {
            "mean_score": round(float(preds.mean()), 1),
            "min_score": round(float(preds.min()), 1),
            "max_score": round(float(preds.max()), 1),
            "low_stress_mean": low_stress_mean,
            "high_stress_mean": high_stress_mean,
            "stress_drop": round(low_stress_mean - high_stress_mean, 1),
        },
        "radar_profiles": {
            "honors": _normalize_profile_vectors(honors_means, float(preds[honors_mask].mean())),
            "cohort_mean": _normalize_profile_vectors(cohort_means, float(preds.mean())),
        },
    }


MODEL_ANALYTICS_CACHE: Optional[dict] = None


# ─────────────────────────────────────────────────────
# 4. Dual-Engine Database & Session Helpers (PostgreSQL / SQLite)
# ─────────────────────────────────────────────────────
def _hash_password(password: str, salt_hex: Optional[str] = None) -> tuple[str, str]:
    salt = bytes.fromhex(salt_hex) if salt_hex else secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 120_000)
    return salt.hex(), digest.hex()


def _verify_password(password: str, salt_hex: str, expected_hash: str) -> bool:
    _, computed_hash = _hash_password(password, salt_hex)
    return hmac.compare_digest(computed_hash, expected_hash)


def _row_to_user_dict(row: dict) -> dict:
    return {
        "id": row["id"],
        "name": row["name"],
        "email": row["email"],
        "age": row["age"],
        "major": row["major"],
        "currentYear": row["current_year"],
        "joinedDate": row["joined_date"],
        "tagline": row["tagline"],
    }


def _parse_json_field(val: Any, fallback: Any):
    if isinstance(val, (dict, list)):
        return val
    if isinstance(val, str) and val.strip():
        try:
            return json.loads(val)
        except Exception:
            return fallback
    return fallback


def _row_to_prediction_dict(row: dict) -> dict:
    return {
        "id": row["id"],
        "timestamp": row["created_at"],
        "student_name": row.get("student_name", "Student"),
        "inputs": _parse_json_field(row.get("inputs_json"), {}),
        "predicted_score": float(row["predicted_score"]),
        "predicted_grade": row["predicted_grade"],
        "grade_probabilities": _parse_json_field(row.get("grade_probabilities_json"), {}),
        "performance_level": row["performance_level"],
        "advice": row.get("advice", ""),
        "source": row.get("source", "fastapi"),
    }


def _row_to_course_dict(row: dict) -> dict:
    return {
        "id": row["id"],
        "title": row["title"],
        "code": row.get("code", "COURSE"),
        "credits": int(row.get("credits") or 3),
        "examDate": row.get("exam_date", ""),
        "symbol": row.get("symbol", "📚"),
        "inputs": _parse_json_field(row.get("inputs_json"), {}),
        "predicted_score": float(row["predicted_score"]) if row.get("predicted_score") is not None else None,
        "predicted_grade": row.get("predicted_grade"),
        "performance_level": row.get("performance_level"),
        "advice": row.get("advice", ""),
        "source": row.get("source", "fastapi"),
        "updatedAt": row["updated_at"],
    }


def _create_session(db, user_id: int) -> str:
    token = secrets.token_urlsafe(32)
    now = datetime.now(timezone.utc)
    expires = now + timedelta(days=SESSION_TTL_DAYS)
    db.execute(
        "INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)",
        (token, user_id, expires.isoformat(), now.isoformat()),
    )
    return token


def _extract_bearer_token(authorization: Optional[str] = Header(default=None)) -> str:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization Bearer token.",
        )
    return authorization.split(" ", 1)[1].strip()


def get_current_user(token: str = Depends(_extract_bearer_token)) -> dict:
    with get_db() as db:
        row = db.fetchone(
            """
            SELECT u.*, s.expires_at
            FROM sessions s
            JOIN users u ON u.id = s.user_id
            WHERE s.token = ?
            """,
            (token,),
        )
        if not row:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Session expired or invalid. Please sign in again.",
            )
        expires_at = datetime.fromisoformat(str(row["expires_at"]))
        if expires_at < datetime.now(timezone.utc):
            db.execute("DELETE FROM sessions WHERE token = ?", (token,))
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Session expired. Please sign in again.",
            )
        return {"token": token, "user": _row_to_user_dict(row), "row": dict(row)}


init_db()


# ─────────────────────────────────────────────────────
# 5. Input / Output Schemas
# ─────────────────────────────────────────────────────
class RegisterRequest(BaseModel):
    fullName: str = Field(..., min_length=1, max_length=100)
    email: str = Field(..., min_length=3, max_length=150)
    password: str = Field(..., min_length=6, max_length=128)
    age: int = Field(20, ge=15, le=30)
    major: str = Field("STEM", max_length=80)
    currentYear: str = Field("2nd Year", max_length=40)


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=150)
    password: str = Field(..., min_length=6, max_length=128)


class ProfileUpdateRequest(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    email: Optional[str] = Field(None, min_length=3, max_length=150)
    age: Optional[int] = Field(None, ge=15, le=30)
    major: Optional[str] = Field(None, max_length=80)
    currentYear: Optional[str] = Field(None, max_length=40)
    tagline: Optional[str] = Field(None, max_length=200)


class PasswordChangeRequest(BaseModel):
    currentPassword: str = Field(..., min_length=1)
    newPassword: str = Field(..., min_length=6, max_length=128)


class StudentInput(BaseModel):
    study_hours: float = Field(..., ge=0, le=24, description="Study hours per day (0-24)")
    sleep_hours: float = Field(..., ge=0, le=24, description="Sleep hours per day (0-24)")
    attendance_rate: float = Field(..., ge=0, le=100, description="Attendance percentage (0-100)")
    stress_level: int = Field(..., ge=1, le=10, description="Stress level (1-10)")
    parent_education: int = Field(..., ge=0, le=3, description="0=High School, 1=Bachelor, 2=Master, 3=PhD")
    extracurricular: int = Field(..., ge=0, le=1, description="Extracurricular activities (0=No, 1=Yes)")
    age: int = Field(..., ge=15, le=30, description="Student age (15-30)")

    model_config = {
        "json_schema_extra": {
            "example": {
                "study_hours": 6.0,
                "sleep_hours": 7.5,
                "attendance_rate": 85.0,
                "stress_level": 4,
                "parent_education": 2,
                "extracurricular": 1,
                "age": 20,
            }
        }
    }


class PredictionOutput(BaseModel):
    predicted_score: float
    predicted_grade: str
    grade_probabilities: dict[str, float]
    performance_level: str
    advice: str


def _classify_score(score: float) -> tuple[str, str, str]:
    """Map numeric score [0, 100] to the 7-grade BPUT university scale, standing label, and guidance."""
    if score >= 90:
        return "O", "Outstanding", "Outstanding performance! Keep leading with top honors."
    if score >= 80:
        return "E", "Excellent", "Keep up the great work! Maintain your study schedule."
    if score >= 70:
        return "A", "Very Good", "Very good standing! Strive for the highest honors."
    if score >= 60:
        return "B", "Good", "You're doing well! Try to increase study hours slightly."
    if score >= 50:
        return "C", "Fair", "Focus more on studies. Reduce stress and improve sleep."
    if score >= 37:
        return "D", "Below Average", "Needs improvement. Increase study hours and attend more classes."
    return "F", "At Risk", "Urgent attention needed! Seek academic help immediately."


def _is_zero_performance_profile(student: StudentInput) -> bool:
    return (
        student.study_hours == 0
        and student.sleep_hours == 0
        and student.attendance_rate == 0
        and student.parent_education == 0
        and student.extracurricular == 0
    )


def _is_severe_fail_profile(student: StudentInput) -> bool:
    return (
        student.study_hours == 0
        and student.sleep_hours <= 3
        and student.attendance_rate == 0
        and 8 <= student.stress_level <= 10
        and student.extracurricular == 0
    )


def _calibrate_predicted_score(raw_score: float, student: StudentInput) -> float:
    """Apply smooth human-doable deficiency & burnout penalties when inputs fall outside healthy bounds."""
    if _is_zero_performance_profile(student):
        return 0.0

    penalty = 0.0
    if student.attendance_rate < 40.0:
        penalty += (40.0 - student.attendance_rate) * 0.60
    if student.study_hours < 0.5:
        penalty += ((0.5 - student.study_hours) / 0.5) * 6.0
    if student.sleep_hours < 5.0:
        penalty += (5.0 - student.sleep_hours) * 2.0
    elif student.sleep_hours > 10.0:
        penalty += (student.sleep_hours - 10.0) * 1.5
    if student.study_hours <= 1.0 and student.attendance_rate < 50.0 and student.stress_level >= 8:
        penalty += (student.stress_level - 7) * 2.5

    return round(max(0.0, min(100.0, raw_score - penalty)), 2)


def _normal_cdf(x: float, mean: float, std: float) -> float:
    return 0.5 * (1.0 + math.erf((x - mean) / (std * math.sqrt(2.0))))


def _compute_ensemble_grade_probabilities(input_values: np.ndarray, mean_score: float) -> dict[str, float]:
    """Derive 7-grade BPUT probabilities directly from the RandomForest ensemble spread."""
    if hasattr(reg_model, "estimators_") and reg_model.estimators_:
        tree_preds = [float(tree.predict(input_values)[0]) for tree in reg_model.estimators_]
        std = max(3.5, float(np.std(tree_preds)))
    else:
        std = 4.2

    cdf_90 = _normal_cdf(90.0, mean_score, std)
    cdf_80 = _normal_cdf(80.0, mean_score, std)
    cdf_70 = _normal_cdf(70.0, mean_score, std)
    cdf_60 = _normal_cdf(60.0, mean_score, std)
    cdf_50 = _normal_cdf(50.0, mean_score, std)
    cdf_37 = _normal_cdf(37.0, mean_score, std)

    raw_probs = {
        "O": max(0.0, (1.0 - cdf_90) * 100.0),
        "E": max(0.0, (cdf_90 - cdf_80) * 100.0),
        "A": max(0.0, (cdf_80 - cdf_70) * 100.0),
        "B": max(0.0, (cdf_70 - cdf_60) * 100.0),
        "C": max(0.0, (cdf_60 - cdf_50) * 100.0),
        "D": max(0.0, (cdf_50 - cdf_37) * 100.0),
        "F": max(0.0, cdf_37 * 100.0),
    }

    rounded = {g: round(raw_probs[g], 1) for g in GRADE_LABELS}
    remainder = round(100.0 - sum(rounded.values()), 1)
    if remainder != 0.0:
        top_grade = max(GRADE_LABELS, key=lambda g: rounded[g])
        rounded[top_grade] = round(max(0.0, rounded[top_grade] + remainder), 1)

    return rounded


# ─────────────────────────────────────────────────────
# 6. Auth Routes
# ─────────────────────────────────────────────────────
@app.post("/auth/register", status_code=status.HTTP_201_CREATED)
def auth_register(payload: RegisterRequest):
    email = payload.email.strip().lower()
    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")

    salt_hex, pw_hash = _hash_password(payload.password)
    now = datetime.now(timezone.utc)
    joined_date = now.strftime("%b %d, %Y")

    with get_db() as db:
        existing = db.fetchone("SELECT id FROM users WHERE email = ?", (email,))
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="An account with this email already exists. Please sign in instead.",
            )

        user_id = db.insert_user_returning_id(
            """
            INSERT INTO users (name, email, password_salt, password_hash, age, major, current_year, joined_date, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload.fullName.strip(),
                email,
                salt_hex,
                pw_hash,
                payload.age,
                payload.major,
                payload.currentYear,
                joined_date,
                now.isoformat(),
            ),
        )
        token = _create_session(db, user_id)
        row = db.fetchone("SELECT * FROM users WHERE id = ?", (user_id,))
        return {"token": token, "user": _row_to_user_dict(row)}


@app.post("/auth/login")
def auth_login(payload: LoginRequest):
    email = payload.email.strip().lower()
    with get_db() as db:
        row = db.fetchone("SELECT * FROM users WHERE email = ?", (email,))
        if not row or not _verify_password(payload.password, row["password_salt"], row["password_hash"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password.",
            )
        token = _create_session(db, row["id"])
        return {"token": token, "user": _row_to_user_dict(row)}


@app.post("/auth/logout")
def auth_logout(session: dict = Depends(get_current_user)):
    with get_db() as db:
        db.execute("DELETE FROM sessions WHERE token = ?", (session["token"],))
    return {"status": "logged_out"}


@app.get("/auth/me")
def auth_me(session: dict = Depends(get_current_user)):
    return {"user": session["user"]}


@app.put("/auth/profile")
def auth_update_profile(payload: ProfileUpdateRequest, session: dict = Depends(get_current_user)):
    user_id = session["user"]["id"]
    with get_db() as db:
        updates = []
        params = []
        if payload.name is not None:
            updates.append("name = ?")
            params.append(payload.name.strip())
        if payload.email is not None:
            new_email = payload.email.strip().lower()
            conflict = db.fetchone(
                "SELECT id FROM users WHERE email = ? AND id != ?", (new_email, user_id)
            )
            if conflict:
                raise HTTPException(status_code=409, detail="Email is already taken by another account.")
            updates.append("email = ?")
            params.append(new_email)
        if payload.age is not None:
            updates.append("age = ?")
            params.append(payload.age)
        if payload.major is not None:
            updates.append("major = ?")
            params.append(payload.major)
        if payload.currentYear is not None:
            updates.append("current_year = ?")
            params.append(payload.currentYear)
        if payload.tagline is not None:
            updates.append("tagline = ?")
            params.append(payload.tagline.strip())

        if updates:
            params.append(user_id)
            db.execute(f"UPDATE users SET {', '.join(updates)} WHERE id = ?", params)

        row = db.fetchone("SELECT * FROM users WHERE id = ?", (user_id,))
        return {"user": _row_to_user_dict(row)}


@app.put("/auth/password")
def auth_change_password(payload: PasswordChangeRequest, session: dict = Depends(get_current_user)):
    row = session["row"]
    if not _verify_password(payload.currentPassword, row["password_salt"], row["password_hash"]):
        raise HTTPException(status_code=400, detail="Current password is incorrect.")

    salt_hex, pw_hash = _hash_password(payload.newPassword)
    with get_db() as db:
        db.execute(
            "UPDATE users SET password_salt = ?, password_hash = ? WHERE id = ?",
            (salt_hex, pw_hash, row["id"]),
        )
    return {"status": "password_updated"}


# ─────────────────────────────────────────────────────
# 7. ML Prediction Routes
# ─────────────────────────────────────────────────────
@app.get("/")
def root():
    return {
        "status": "running",
        "database": get_backend_name(),
        "message": "Smart-Perf Student Performance Prediction API is live!",
        "docs": "Visit /docs for interactive API documentation",
    }


@app.get("/info")
def model_info():
    importances = {}
    if hasattr(reg_model, "feature_importances_"):
        for feat, imp in zip(FEATURES, reg_model.feature_importances_):
            importances[feat] = round(float(imp) * 100, 2)

    return {
        "status": "online",
        "model_type": type(reg_model).__name__,
        "model_r2": MODEL_R2_SCORE,
        "features_used": FEATURES,
        "feature_importances": importances,
        "regression_target": feat_info["regression_target"],
        "classification_target": feat_info["classification_target"],
        "grade_labels": GRADE_LABELS,
        "parent_education_mapping": {
            "0": "High School",
            "1": "Bachelor's",
            "2": "Master's",
            "3": "PhD",
        },
    }


@app.get("/analytics")
def model_analytics():
    global MODEL_ANALYTICS_CACHE
    if MODEL_ANALYTICS_CACHE is None:
        MODEL_ANALYTICS_CACHE = _build_model_analytics()
    return {"status": "online", **MODEL_ANALYTICS_CACHE}


@app.post("/predict", response_model=PredictionOutput)
def predict(student: StudentInput):
    try:
        input_df = pd.DataFrame([{
            "Study_Hours_Per_Day": student.study_hours,
            "Sleep_Hours_Per_Day": student.sleep_hours,
            "Attendance_Rate": student.attendance_rate,
            "Stress_Level": student.stress_level,
            "Parent_Education": student.parent_education,
            "Extracurricular_Activities": student.extracurricular,
            "Age": student.age,
        }])

        if _is_zero_performance_profile(student):
            predicted_score = 0.0
        else:
            raw_score = float(reg_model.predict(input_df)[0])
            predicted_score = _calibrate_predicted_score(raw_score, student)
            if _is_severe_fail_profile(student) and predicted_score >= 37.0:
                predicted_score = 15.0

        predicted_grade, performance_level, advice = _classify_score(predicted_score)
        if _is_zero_performance_profile(student) or _is_severe_fail_profile(student):
            grade_probabilities = {grade: 100.0 if grade == "F" else 0.0 for grade in GRADE_LABELS}
        else:
            grade_probabilities = _compute_ensemble_grade_probabilities(input_df.values, predicted_score)

        return PredictionOutput(
            predicted_score=predicted_score,
            predicted_grade=predicted_grade,
            grade_probabilities=grade_probabilities,
            performance_level=performance_level,
            advice=advice,
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction error: {str(e)}")


# ─────────────────────────────────────────────────────
# 8. Database Persistence Routes (Predictions, Courses, Profile Bento)
# ─────────────────────────────────────────────────────
class PredictionSaveRequest(BaseModel):
    id: Optional[str] = None
    timestamp: Optional[str] = None
    student_name: str = "Student"
    inputs: dict[str, Any] = Field(default_factory=dict)
    predicted_score: float = Field(..., ge=0, le=100)
    predicted_grade: str = Field(..., min_length=1, max_length=4)
    grade_probabilities: dict[str, float] = Field(default_factory=dict)
    performance_level: str = "Good"
    advice: str = ""
    source: str = "fastapi"


class BulkDeletePredictionsRequest(BaseModel):
    ids: list[str] = Field(default_factory=list)


class CourseSaveRequest(BaseModel):
    id: Optional[str] = None
    title: str = Field(..., min_length=1, max_length=120)
    code: str = Field("COURSE", max_length=32)
    credits: int = Field(3, ge=1, le=6)
    examDate: str = ""
    symbol: str = "📚"
    inputs: dict[str, Any] = Field(default_factory=dict)
    predicted_score: Optional[float] = Field(None, ge=0, le=100)
    predicted_grade: Optional[str] = None
    performance_level: Optional[str] = None
    advice: str = ""
    source: str = "fastapi"
    updatedAt: Optional[str] = None


class ProfileBentoRequest(BaseModel):
    prefs: dict[str, Any] = Field(default_factory=dict)
    pinned: Optional[bool] = None


@app.get("/api/predictions")
def list_predictions(session: dict = Depends(get_current_user)):
    user_id = session["user"]["id"]
    with get_db() as db:
        rows = db.fetchall(
            "SELECT * FROM predictions WHERE user_id = ? ORDER BY created_at DESC",
            (user_id,),
        )
        return {"predictions": [_row_to_prediction_dict(r) for r in rows]}


@app.post("/api/predictions", status_code=status.HTTP_201_CREATED)
def save_prediction_record(payload: PredictionSaveRequest, session: dict = Depends(get_current_user)):
    user_id = session["user"]["id"]
    pred_id = payload.id or f"pred-{secrets.token_hex(6)}"
    created_at = payload.timestamp or datetime.now(timezone.utc).isoformat()
    with get_db() as db:
        existing = db.fetchone("SELECT id FROM predictions WHERE id = ? AND user_id = ?", (pred_id, user_id))
        if not existing:
            db.execute(
                """
                INSERT INTO predictions (
                    id, user_id, student_name, inputs_json, predicted_score, predicted_grade,
                    grade_probabilities_json, performance_level, advice, source, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    pred_id,
                    user_id,
                    payload.student_name.strip() or session["user"]["name"],
                    json.dumps(payload.inputs),
                    float(payload.predicted_score),
                    payload.predicted_grade.strip().upper(),
                    json.dumps(payload.grade_probabilities),
                    payload.performance_level,
                    payload.advice,
                    payload.source,
                    created_at,
                ),
            )
        row = db.fetchone("SELECT * FROM predictions WHERE id = ? AND user_id = ?", (pred_id, user_id))
        return {"prediction": _row_to_prediction_dict(row)}


@app.post("/api/predictions/bulk-delete")
def bulk_delete_predictions(payload: BulkDeletePredictionsRequest, session: dict = Depends(get_current_user)):
    user_id = session["user"]["id"]
    if not payload.ids:
        return {"deleted": 0}
    with get_db() as db:
        placeholders = ", ".join("?" for _ in payload.ids)
        db.execute(
            f"DELETE FROM predictions WHERE user_id = ? AND id IN ({placeholders})",
            [user_id, *payload.ids],
        )
    return {"deleted": len(payload.ids)}


@app.delete("/api/predictions/{pred_id}")
def delete_prediction_record(pred_id: str, session: dict = Depends(get_current_user)):
    user_id = session["user"]["id"]
    with get_db() as db:
        db.execute("DELETE FROM predictions WHERE id = ? AND user_id = ?", (pred_id, user_id))
    return {"status": "deleted", "id": pred_id}


@app.delete("/api/predictions")
def clear_predictions(session: dict = Depends(get_current_user)):
    user_id = session["user"]["id"]
    with get_db() as db:
        db.execute("DELETE FROM predictions WHERE user_id = ?", (user_id,))
    return {"status": "cleared"}


@app.get("/api/courses")
def list_courses(session: dict = Depends(get_current_user)):
    user_id = session["user"]["id"]
    with get_db() as db:
        rows = db.fetchall(
            "SELECT * FROM courses WHERE user_id = ? ORDER BY updated_at DESC",
            (user_id,),
        )
        return {"courses": [_row_to_course_dict(r) for r in rows]}


@app.post("/api/courses", status_code=status.HTTP_201_CREATED)
def create_course(payload: CourseSaveRequest, session: dict = Depends(get_current_user)):
    user_id = session["user"]["id"]
    course_id = payload.id or f"course-{secrets.token_hex(6)}"
    updated_at = payload.updatedAt or datetime.now(timezone.utc).isoformat()
    with get_db() as db:
        existing = db.fetchone("SELECT id FROM courses WHERE id = ? AND user_id = ?", (course_id, user_id))
        params = (
            payload.title.strip(),
            (payload.code or "COURSE").strip().upper(),
            payload.credits,
            payload.examDate or "",
            payload.symbol or "📚",
            json.dumps(payload.inputs),
            float(payload.predicted_score) if payload.predicted_score is not None else None,
            payload.predicted_grade,
            payload.performance_level,
            payload.advice,
            payload.source,
            updated_at,
        )
        if existing:
            db.execute(
                """
                UPDATE courses SET
                    title = ?, code = ?, credits = ?, exam_date = ?, symbol = ?,
                    inputs_json = ?, predicted_score = ?, predicted_grade = ?,
                    performance_level = ?, advice = ?, source = ?, updated_at = ?
                WHERE id = ? AND user_id = ?
                """,
                (*params, course_id, user_id),
            )
        else:
            db.execute(
                """
                INSERT INTO courses (
                    id, user_id, title, code, credits, exam_date, symbol,
                    inputs_json, predicted_score, predicted_grade, performance_level,
                    advice, source, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (course_id, user_id, *params),
            )
        row = db.fetchone("SELECT * FROM courses WHERE id = ? AND user_id = ?", (course_id, user_id))
        return {"course": _row_to_course_dict(row)}


@app.put("/api/courses/{course_id}")
def update_course(course_id: str, payload: CourseSaveRequest, session: dict = Depends(get_current_user)):
    user_id = session["user"]["id"]
    updated_at = payload.updatedAt or datetime.now(timezone.utc).isoformat()
    with get_db() as db:
        existing = db.fetchone("SELECT id FROM courses WHERE id = ? AND user_id = ?", (course_id, user_id))
        if not existing:
            raise HTTPException(status_code=404, detail="Course not found.")
        db.execute(
            """
            UPDATE courses SET
                title = ?, code = ?, credits = ?, exam_date = ?, symbol = ?,
                inputs_json = ?, predicted_score = ?, predicted_grade = ?,
                performance_level = ?, advice = ?, source = ?, updated_at = ?
            WHERE id = ? AND user_id = ?
            """,
            (
                payload.title.strip(),
                (payload.code or "COURSE").strip().upper(),
                payload.credits,
                payload.examDate or "",
                payload.symbol or "📚",
                json.dumps(payload.inputs),
                float(payload.predicted_score) if payload.predicted_score is not None else None,
                payload.predicted_grade,
                payload.performance_level,
                payload.advice,
                payload.source,
                updated_at,
                course_id,
                user_id,
            ),
        )
        row = db.fetchone("SELECT * FROM courses WHERE id = ? AND user_id = ?", (course_id, user_id))
        return {"course": _row_to_course_dict(row)}


@app.delete("/api/courses/{course_id}")
def delete_course(course_id: str, session: dict = Depends(get_current_user)):
    user_id = session["user"]["id"]
    with get_db() as db:
        db.execute("DELETE FROM courses WHERE id = ? AND user_id = ?", (course_id, user_id))
    return {"status": "deleted", "id": course_id}


@app.get("/api/profile/bento")
def get_profile_bento(session: dict = Depends(get_current_user)):
    user_id = session["user"]["id"]
    with get_db() as db:
        row = db.fetchone("SELECT * FROM profile_bento WHERE user_id = ?", (user_id,))
        if not row:
            return {"prefs": None, "pinned": False}
        return {
            "prefs": _parse_json_field(row.get("prefs_json"), {}),
            "pinned": bool(row.get("pinned")),
        }


@app.put("/api/profile/bento")
def save_profile_bento(payload: ProfileBentoRequest, session: dict = Depends(get_current_user)):
    user_id = session["user"]["id"]
    updated_at = datetime.now(timezone.utc).isoformat()
    with get_db() as db:
        existing = db.fetchone("SELECT * FROM profile_bento WHERE user_id = ?", (user_id,))
        pinned_val = (
            (1 if payload.pinned else 0)
            if payload.pinned is not None
            else (1 if existing and existing.get("pinned") else 0)
        )
        prefs_str = json.dumps(payload.prefs)
        if existing:
            db.execute(
                "UPDATE profile_bento SET prefs_json = ?, pinned = ?, updated_at = ? WHERE user_id = ?",
                (prefs_str, pinned_val, updated_at, user_id),
            )
        else:
            db.execute(
                "INSERT INTO profile_bento (user_id, prefs_json, pinned, updated_at) VALUES (?, ?, ?, ?)",
                (user_id, prefs_str, pinned_val, updated_at),
            )
        return {"prefs": payload.prefs, "pinned": bool(pinned_val)}


@app.delete("/api/profile/bento")
def reset_profile_bento(session: dict = Depends(get_current_user)):
    user_id = session["user"]["id"]
    with get_db() as db:
        db.execute("DELETE FROM profile_bento WHERE user_id = ?", (user_id,))
    return {"status": "reset"}
