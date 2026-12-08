"""Automated verification tests for Smart-Perf FastAPI ML & Auth endpoints."""

import os
import sys
import tempfile

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
APP_DIR = os.path.join(BASE_DIR, "app")
if APP_DIR not in sys.path:
    sys.path.insert(0, APP_DIR)

# Use isolated temp DB for auth tests so local dev / production DB stays untouched
_tmp_db = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
_tmp_db.close()
os.environ["DATABASE_URL"] = ""
os.environ["SMARTPERF_AUTH_DB"] = _tmp_db.name

from fastapi import HTTPException  # noqa: E402
from main import (  # noqa: E402
    BulkDeletePredictionsRequest,
    CourseSaveRequest,
    GRADE_LABELS,
    LoginRequest,
    PasswordChangeRequest,
    PredictionSaveRequest,
    ProfileBentoRequest,
    ProfileUpdateRequest,
    RegisterRequest,
    StudentInput,
    _classify_score,
    auth_change_password,
    auth_login,
    auth_logout,
    auth_me,
    auth_register,
    auth_update_profile,
    bulk_delete_predictions,
    clear_predictions,
    create_course,
    delete_course,
    delete_prediction_record,
    get_current_user,
    get_profile_bento,
    list_courses,
    list_predictions,
    model_analytics,
    model_info,
    predict,
    reset_profile_bento,
    root,
    save_prediction_record,
    save_profile_bento,
    update_course,
)


def test_health_and_info():
    health = root()
    assert health["status"] == "running"
    assert health["database"] in ("sqlite", "postgresql")

    info = model_info()
    assert info["status"] == "online"
    assert info["model_type"] == "RandomForestRegressor"
    assert info["grade_labels"] == GRADE_LABELS
    assert len(info["features_used"]) == 7
    assert abs(sum(info["feature_importances"].values()) - 100.0) <= 0.2

    analytics = model_analytics()
    assert analytics["status"] == "online"
    assert analytics["model_metrics"]["sample_count"] == 1000
    assert analytics["model_metrics"]["r2"] > 0.9
    assert sum(analytics["grade_distribution"].values()) == 1000
    assert len(analytics["study_sensitivity_curve"]) >= 5
    assert len(analytics["radar_profiles"]["honors"]) == 8
    assert len(analytics["radar_profiles"]["cohort_mean"]) == 8


def test_predictions_and_bounds():
    assert _classify_score(34.99)[0] == "F"
    assert _classify_score(35.0)[0] == "D"

    zero_profile = predict(
        StudentInput(
            study_hours=0,
            sleep_hours=0,
            attendance_rate=0,
            stress_level=1,
            parent_education=0,
            extracurricular=0,
            age=15,
        )
    )
    assert zero_profile.predicted_score == 0.0
    assert zero_profile.predicted_grade == "F"
    assert zero_profile.grade_probabilities["F"] == 100.0

    for stress_val in (8, 9, 10):
        severe_fail_profile = predict(
            StudentInput(
                study_hours=0,
                sleep_hours=0,
                attendance_rate=0,
                stress_level=stress_val,
                parent_education=1,
                extracurricular=0,
                age=20,
            )
        )
        assert severe_fail_profile.predicted_score < 35.0
        assert severe_fail_profile.predicted_grade == "F"
        assert severe_fail_profile.grade_probabilities["F"] == 100.0

    ui_fail_profile = predict(
        StudentInput(
            study_hours=0,
            sleep_hours=2,
            attendance_rate=0,
            stress_level=10,
            parent_education=0,
            extracurricular=0,
            age=20,
        )
    )
    assert ui_fail_profile.predicted_score < 35.0
    assert ui_fail_profile.predicted_grade == "F"

    high_risk_profile = StudentInput(
        study_hours=0,
        sleep_hours=4,
        attendance_rate=50,
        stress_level=8,
        parent_education=1,
        extracurricular=0,
        age=20,
    )
    high_risk_prediction = predict(high_risk_profile)
    assert high_risk_prediction.predicted_score >= 35
    assert high_risk_prediction.predicted_grade == "D"

    cases = [
        ("Topper", dict(study_hours=12.0, sleep_hours=8.0, attendance_rate=98.0, stress_level=1, parent_education=3, extracurricular=1, age=20)),
        ("Average", dict(study_hours=4.5, sleep_hours=7.0, attendance_rate=72.0, stress_level=5, parent_education=1, extracurricular=0, age=19)),
        ("Struggling", dict(study_hours=1.5, sleep_hours=4.5, attendance_rate=50.0, stress_level=9, parent_education=0, extracurricular=0, age=22)),
    ]

    scores = {}
    for label, payload in cases:
        res = predict(StudentInput(**payload))
        assert 0.0 <= res.predicted_score <= 100.0, f"{label} score out of bounds"
        assert res.predicted_grade in GRADE_LABELS, f"Invalid grade: {res.predicted_grade}"
        assert list(res.grade_probabilities.keys()) == GRADE_LABELS
        total_prob = round(sum(res.grade_probabilities.values()), 1)
        assert abs(total_prob - 100.0) <= 0.1, f"{label} probability sum={total_prob}"
        scores[label] = res.predicted_score
        print(f"  {label}: score={res.predicted_score}, grade={res.predicted_grade} ({res.performance_level})")

    assert scores["Topper"] > scores["Average"] > scores["Struggling"], "Score ordering failed"


def test_auth_register_login_logout_flow():
    # 1. Register a brand-new student
    reg_res = auth_register(
        RegisterRequest(
            fullName="Priya Sharma",
            email="priya.sharma@university.edu",
            password="MyPassword123",
            age=20,
            major="STEM",
            currentYear="3rd Year",
        )
    )
    token1 = reg_res["token"]
    assert reg_res["user"]["email"] == "priya.sharma@university.edu"
    assert reg_res["user"]["name"] == "Priya Sharma"

    # 2. Duplicate registration must fail with 409
    try:
        auth_register(
            RegisterRequest(
                fullName="Priya Duplicate",
                email="priya.sharma@university.edu",
                password="AnotherPassword1",
            )
        )
        raise AssertionError("Duplicate email registration should have failed")
    except HTTPException as exc:
        assert exc.status_code == 409

    # 3. Wrong password must fail with 401
    try:
        auth_login(LoginRequest(email="priya.sharma@university.edu", password="WrongPassword"))
        raise AssertionError("Wrong password login should have failed")
    except HTTPException as exc:
        assert exc.status_code == 401

    # 4. Valid login issues new session token
    login_res = auth_login(LoginRequest(email="priya.sharma@university.edu", password="MyPassword123"))
    token2 = login_res["token"]
    assert token2 != token1

    # 5. Authenticated /me check & profile update
    sess = get_current_user(token2)
    me_res = auth_me(sess)
    assert me_res["user"]["name"] == "Priya Sharma"

    upd_res = auth_update_profile(ProfileUpdateRequest(major="Computer Science"), sess)
    assert upd_res["user"]["major"] == "Computer Science"

    # 6. Password change works and invalidates old password
    auth_change_password(
        PasswordChangeRequest(currentPassword="MyPassword123", newPassword="NewSecretPassword1"),
        get_current_user(token2),
    )
    login_new = auth_login(LoginRequest(email="priya.sharma@university.edu", password="NewSecretPassword1"))
    token3 = login_new["token"]

    # 7. Database persistence CRUD for predictions, courses, and profile bento
    active_sess = get_current_user(token3)

    saved_pred = save_prediction_record(
        PredictionSaveRequest(
            id="test-pred-1",
            inputs={"study_hours": 7.5, "sleep_hours": 8.0, "attendance_rate": 92.0, "stress_level": 3, "parent_education": 2, "extracurricular": 1, "age": 20},
            predicted_score=84.5,
            predicted_grade="E",
            grade_probabilities={"O": 12.0, "E": 75.0, "A": 13.0, "B": 0.0, "C": 0.0, "D": 0.0, "F": 0.0},
            performance_level="Excellent",
            advice="Keep it up!",
        ),
        active_sess,
    )
    assert saved_pred["prediction"]["id"] == "test-pred-1"
    assert len(list_predictions(active_sess)["predictions"]) == 1

    bulk_delete_predictions(BulkDeletePredictionsRequest(ids=["test-pred-1"]), active_sess)
    assert len(list_predictions(active_sess)["predictions"]) == 0
    clear_predictions(active_sess)

    created_course = create_course(
        CourseSaveRequest(
            id="course-db-1",
            title="Machine Learning",
            code="CS301",
            credits=4,
            predicted_score=88.0,
            predicted_grade="E",
            performance_level="Excellent",
        ),
        active_sess,
    )
    assert created_course["course"]["code"] == "CS301"
    updated_course = update_course(
        "course-db-1",
        CourseSaveRequest(id="course-db-1", title="Machine Learning II", code="CS302", credits=4),
        active_sess,
    )
    assert updated_course["course"]["code"] == "CS302"
    assert len(list_courses(active_sess)["courses"]) == 1
    delete_course("course-db-1", active_sess)
    assert len(list_courses(active_sess)["courses"]) == 0

    saved_bento = save_profile_bento(ProfileBentoRequest(prefs={"targetScore": 92}, pinned=True), active_sess)
    assert saved_bento["pinned"] is True
    fetched_bento = get_profile_bento(active_sess)
    assert fetched_bento["prefs"]["targetScore"] == 92
    reset_profile_bento(active_sess)
    assert get_profile_bento(active_sess)["prefs"] is None
    print("  Database CRUD (predictions, courses, profile_bento): OK")

    # 8. Logout revokes session token
    auth_logout(active_sess)
    try:
        get_current_user(token3)
        raise AssertionError("Logged-out token should not validate")
    except HTTPException as exc:
        assert exc.status_code == 401
    print("  Auth flow (register, duplicate check, login, me, profile, password, logout): OK")


if __name__ == "__main__":
    try:
        print("=== BACKEND API, ML & AUTH TESTS ===")
        test_health_and_info()
        test_predictions_and_bounds()
        test_auth_register_login_logout_flow()
        print("All backend tests PASSED!")
    finally:
        if os.path.exists(_tmp_db.name):
            os.remove(_tmp_db.name)
