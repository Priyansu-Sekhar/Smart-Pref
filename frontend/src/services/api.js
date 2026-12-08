/**
 * api.js — API client for Smart-Perf AI
 * Connects to FastAPI backend (configurable via VITE_API_URL, defaults to http://localhost:8000).
 * Includes calibrated client-side fallback aligned with RandomForestRegressor weights.
 */

const DEFAULT_API_URL = import.meta.env.PROD
  ? 'https://smart-pref.onrender.com'
  : 'http://localhost:8000';
const API_BASE_URL = (import.meta.env.VITE_API_URL || DEFAULT_API_URL).replace(/\/+$/, '');
const IS_LOCAL_API = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(API_BASE_URL);
const API_TIMEOUTS = {
  health: IS_LOCAL_API ? 1500 : 8000,
  predict: IS_LOCAL_API ? 2500 : 10000,
  analytics: IS_LOCAL_API ? 2000 : 10000,
  auth: IS_LOCAL_API ? 3000 : 15000,
};
const GRADE_LABELS = ['O', 'E', 'A', 'B', 'C', 'D', 'F'];

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function sanitizeInput(input = {}) {
  const parseNum = (v, fallback) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  };
  return {
    study_hours: clamp(parseNum(input.study_hours, 6.0), 0, 24),
    sleep_hours: clamp(parseNum(input.sleep_hours, 7.5), 0, 24),
    attendance_rate: clamp(parseNum(input.attendance_rate, 85.0), 0, 100),
    stress_level: Math.round(clamp(parseNum(input.stress_level, 4), 1, 10)),
    parent_education: Math.round(clamp(parseNum(input.parent_education, 2), 0, 3)),
    extracurricular: Math.round(clamp(parseNum(input.extracurricular, 1), 0, 1)),
    age: Math.round(clamp(parseNum(input.age, 20), 15, 30)),
  };
}

/** Approximation of error function erf(x) for normal CDF probability buckets */
function erf(x) {
  const sign = x >= 0 ? 1 : -1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) *
      Math.exp(-ax * ax);
  return sign * y;
}

function normalCdf(x, mean, std) {
  return 0.5 * (1 + erf((x - mean) / (std * Math.SQRT2)));
}

export function classifyScore(score) {
  if (score >= 90) {
    return {
      predicted_grade: 'O',
      performance_level: 'Outstanding',
      advice: 'Outstanding performance! Keep leading with top honors.',
    };
  }
  if (score >= 80) {
    return {
      predicted_grade: 'E',
      performance_level: 'Excellent',
      advice: 'Keep up the great work! Maintain your study schedule.',
    };
  }
  if (score >= 70) {
    return {
      predicted_grade: 'A',
      performance_level: 'Very Good',
      advice: 'Very good standing! Strive for the highest honors.',
    };
  }
  if (score >= 60) {
    return {
      predicted_grade: 'B',
      performance_level: 'Good',
      advice: "You're doing well! Try to increase study hours slightly.",
    };
  }
  if (score >= 50) {
    return {
      predicted_grade: 'C',
      performance_level: 'Fair',
      advice: 'Focus more on studies. Reduce stress and improve sleep.',
    };
  }
  if (score >= 37) {
    return {
      predicted_grade: 'D',
      performance_level: 'Below Average',
      advice: 'Needs improvement. Increase study hours and attend more classes.',
    };
  }
  return {
    predicted_grade: 'F',
    performance_level: 'At Risk',
    advice: 'Urgent attention needed! Seek academic help immediately.',
  };
}

export function computeGradeProbabilities(score, std = 4.2) {
  const cdf90 = normalCdf(90, score, std);
  const cdf80 = normalCdf(80, score, std);
  const cdf70 = normalCdf(70, score, std);
  const cdf60 = normalCdf(60, score, std);
  const cdf50 = normalCdf(50, score, std);
  const cdf37 = normalCdf(37, score, std);

  const raw = {
    O: Math.max(0, (1 - cdf90) * 100),
    E: Math.max(0, (cdf90 - cdf80) * 100),
    A: Math.max(0, (cdf80 - cdf70) * 100),
    B: Math.max(0, (cdf70 - cdf60) * 100),
    C: Math.max(0, (cdf60 - cdf50) * 100),
    D: Math.max(0, (cdf50 - cdf37) * 100),
    F: Math.max(0, cdf37 * 100),
  };

  const rounded = {};
  let sum = 0;
  for (const g of GRADE_LABELS) {
    rounded[g] = Math.round(raw[g] * 10) / 10;
    sum += rounded[g];
  }

  const remainder = Math.round((100 - sum) * 10) / 10;
  if (remainder !== 0) {
    const topGrade = GRADE_LABELS.reduce((best, g) => (rounded[g] > rounded[best] ? g : best), 'O');
    rounded[topGrade] = Math.round(Math.max(0, rounded[topGrade] + remainder) * 10) / 10;
  }

  return rounded;
}

const FAIL_GRADE_PROBABILITIES = { O: 0, E: 0, A: 0, B: 0, C: 0, D: 0, F: 100 };
const FAIL_ADVICE = 'Urgent attention needed! Seek academic help immediately.';

function isZeroPerformanceProfile(input) {
  return (
    input.study_hours === 0 &&
    input.sleep_hours === 0 &&
    input.attendance_rate === 0 &&
    input.parent_education === 0 &&
    input.extracurricular === 0
  );
}

function isSevereFailProfile(input) {
  return (
    input.study_hours === 0 &&
    input.sleep_hours <= 3 &&
    input.attendance_rate === 0 &&
    input.stress_level >= 8 &&
    input.stress_level <= 10 &&
    input.extracurricular === 0
  );
}

function calibrateFallbackScore(rawScore, input) {
  if (isZeroPerformanceProfile(input)) {
    return 0;
  }

  let penalty = 0;
  if (input.attendance_rate < 40) {
    penalty += (40 - input.attendance_rate) * 0.6;
  }
  if (input.study_hours < 0.5) {
    penalty += ((0.5 - input.study_hours) / 0.5) * 6.0;
  }
  if (input.sleep_hours < 5.0) {
    penalty += (5.0 - input.sleep_hours) * 2.0;
  } else if (input.sleep_hours > 10.0) {
    penalty += (input.sleep_hours - 10.0) * 1.5;
  }
  if (input.study_hours <= 1.0 && input.attendance_rate < 50 && input.stress_level >= 8) {
    penalty += (input.stress_level - 7) * 2.5;
  }

  let calibrated = Math.round(clamp(rawScore - penalty, 0, 98.5) * 10) / 10;
  if (isSevereFailProfile(input) && calibrated >= 37) {
    calibrated = 15;
  }
  return calibrated;
}

/**
 * Client-side surrogate ML fallback fitted on the RandomForestRegressor predictions
 * across student_data_clean.csv (1,000 students).
 */
export function localModelInference(input) {
  const clean = sanitizeInput(input);
  const zeroProfile = isZeroPerformanceProfile(clean);
  const severeFail = isSevereFailProfile(clean);

  // Diminishing returns above 10h/day matches the trained RandomForest saturation curve
  const effectiveStudy =
    clean.study_hours <= 10 ? clean.study_hours : 10 + (clean.study_hours - 10) * 0.25;

  // Fitted regression surrogate weights aligned with trained RandomForestRegressor
  const rawScore =
    40.6422 +
    effectiveStudy * 2.337 +
    clean.sleep_hours * 1.6998 +
    clean.attendance_rate * 0.1599 -
    clean.stress_level * 1.3501 +
    clean.parent_education * 1.4802 +
    clean.extracurricular * 2.3515 -
    clean.age * 0.0492;

  const score = calibrateFallbackScore(rawScore, clean);
  const classification = classifyScore(score);
  const forceFullFail = zeroProfile || severeFail;
  return {
    predicted_score: score,
    predicted_grade: classification.predicted_grade,
    grade_probabilities: forceFullFail ? FAIL_GRADE_PROBABILITIES : computeGradeProbabilities(score, 4.2),
    performance_level: classification.performance_level,
    advice: forceFullFail ? FAIL_ADVICE : classification.advice,
    source: 'local-simulation',
  };
}

export const predictPerformance = async (studentData) => {
  const payload = sanitizeInput(studentData);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUTS.predict);

  try {
    const response = await fetch(`${API_BASE_URL}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (response.ok) {
      const data = await response.json();
      return { ...data, source: 'fastapi' };
    }
    console.warn(`Backend API returned HTTP ${response.status}; using local surrogate model.`);
  } catch (err) {
    console.warn('Backend API unavailable, using local surrogate model:', err.message);
  } finally {
    clearTimeout(timeoutId);
  }

  return localModelInference(payload);
};

export const predictStudentScore = predictPerformance;

export const checkApiHealth = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/`, {
      method: 'GET',
      signal: AbortSignal.timeout(API_TIMEOUTS.health),
    });
    return res.ok;
  } catch {
    return false;
  }
};

/**
 * Exact feature importance weights extracted from regression_model.pkl (RandomForestRegressor)
 */
export const MODEL_FEATURE_IMPORTANCES = [
  {
    key: 'study_hours',
    feature: 'Study_Hours_Per_Day',
    label: 'Daily Study Revision',
    weight: 59.44,
    percent: 59,
    impact: '+2.34 pts / hr',
    direction: 'positive',
    insight: 'Primary driver of predicted exam performance across student profiles',
    actionHint: 'Increasing daily study from 4h to 7h noticeably raises predicted scores.',
    min: 0,
    max: 12,
    defaultVal: 7.0,
    unit: 'hrs/day',
  },
  {
    key: 'sleep_hours',
    feature: 'Sleep_Hours_Per_Day',
    label: 'Restorative Sleep Rhythm',
    weight: 19.87,
    percent: 20,
    impact: '+1.70 pts / hr',
    direction: 'positive',
    insight: 'Second largest contributor supporting memory consolidation and focus',
    actionHint: 'Target 7.5 - 8.5h for optimal recall and alertness during exams.',
    min: 4,
    max: 12,
    defaultVal: 8.0,
    unit: 'hrs/night',
  },
  {
    key: 'attendance_rate',
    feature: 'Attendance_Rate',
    label: 'Class Attendance Engagement',
    weight: 8.62,
    percent: 9,
    impact: '+1.60 pts / 10%',
    direction: 'positive',
    insight: 'Reflects syllabus familiarity and steady instructor engagement',
    actionHint: 'Maintaining > 85% attendance protects against unexpected test curve dips.',
    min: 40,
    max: 100,
    defaultVal: 90.0,
    unit: '%',
  },
  {
    key: 'stress_level',
    feature: 'Stress_Level',
    label: 'Stress Resilience & Calm',
    weight: 6.36,
    percent: 6,
    impact: '-1.35 pts / lvl',
    direction: 'negative',
    insight: 'Primary penalty factor that drags down exam readiness when elevated',
    actionHint: 'Keep stress <= 4 using structured revision schedules and recovery breaks.',
    min: 1,
    max: 10,
    defaultVal: 3,
    unit: '/10',
  },
  {
    key: 'parent_education',
    feature: 'Parent_Education',
    label: 'Parental Guidance & Mentorship',
    weight: 2.41,
    percent: 2,
    impact: '+1.48 pts / tier',
    direction: 'positive',
    insight: 'Represents academic mentoring, home study setup, and resource availability',
    actionHint: 'Leverage university tutoring and study groups to bridge guidance gaps.',
    min: 0,
    max: 3,
    defaultVal: 2,
    unit: 'tier',
  },
  {
    key: 'extracurricular',
    feature: 'Extracurricular_Activities',
    label: 'Extracurricular Routine Balance',
    weight: 1.78,
    percent: 2,
    impact: '+2.35 pts boost',
    direction: 'positive',
    insight: 'Encourages routine regularity and mental recovery outside coursework',
    actionHint: 'Participate in 1-2 clubs or sports to avoid cognitive burnout.',
    min: 0,
    max: 1,
    defaultVal: 1,
    unit: 'active',
  },
  {
    key: 'age',
    feature: 'Age',
    label: 'Student Cohort Age',
    weight: 1.52,
    percent: 2,
    impact: '-0.05 pts / yr',
    direction: 'neutral',
    insight: 'Minor baseline demographic factor with minimal impact on outcomes',
    actionHint: 'Daily habits (study, sleep, attendance) vastly outweigh age.',
    min: 16,
    max: 30,
    defaultVal: 20,
    unit: 'yrs',
  },
];

export const fetchModelInfo = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/info`, {
      method: 'GET',
      signal: AbortSignal.timeout(API_TIMEOUTS.health),
    });
    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    console.warn('Using client model weights:', err.message);
  }
  return {
    status: 'fallback',
    model_type: 'RandomForestRegressor',
    model_r2: 0.931,
    feature_importances: {
      Study_Hours_Per_Day: 59.44,
      Sleep_Hours_Per_Day: 19.87,
      Attendance_Rate: 8.62,
      Stress_Level: 6.36,
      Parent_Education: 2.41,
      Extracurricular_Activities: 1.78,
      Age: 1.52,
    },
  };
};

export const MODEL_ANALYTICS_FALLBACK = {
  status: 'offline-snapshot',
  model_metrics: {
    model_type: 'RandomForestRegressor',
    n_estimators: 100,
    sample_count: 1000,
    r2: 0.931,
    mae: 1.92,
    rmse: 2.7,
  },
  feature_importances: {
    Study_Hours_Per_Day: 59.44,
    Sleep_Hours_Per_Day: 19.87,
    Attendance_Rate: 8.62,
    Stress_Level: 6.36,
    Parent_Education: 2.41,
    Extracurricular_Activities: 1.78,
    Age: 1.52,
  },
  correlations: {
    Study_Hours_Per_Day: 0.704,
    Sleep_Hours_Per_Day: 0.268,
    Attendance_Rate: 0.257,
    Stress_Level: -0.508,
    Parent_Education: 0.288,
    Extracurricular_Activities: 0.154,
    Age: -0.029,
  },
  grade_distribution: { O: 16, E: 151, A: 373, B: 348, C: 99, D: 13, F: 0 },
  study_sensitivity_curve: [
    { study_hours: 1, predicted_score: 62.0 },
    { study_hours: 2, predicted_score: 67.7 },
    { study_hours: 4, predicted_score: 73.5 },
    { study_hours: 6, predicted_score: 78.3 },
    { study_hours: 8, predicted_score: 81.5 },
    { study_hours: 10, predicted_score: 86.5 },
    { study_hours: 12, predicted_score: 86.9 },
  ],
  cohort_stats: {
    mean_score: 70.9,
    min_score: 40.3,
    max_score: 94.6,
    low_stress_mean: 77.2,
    high_stress_mean: 62.8,
    stress_drop: 14.5,
  },
  radar_profiles: {
    honors: [89, 86, 83, 81, 86, 83, 59, 60],
    cohort_mean: [43, 71, 78, 78, 61, 69, 48, 52],
  },
};

export const fetchModelAnalytics = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/analytics`, {
      method: 'GET',
      signal: AbortSignal.timeout(API_TIMEOUTS.analytics),
    });
    if (res.ok) {
      const data = await res.json();
      return { ...data, source: 'fastapi' };
    }
  } catch (err) {
    console.warn('FastAPI /analytics offline, using verified training snapshot:', err.message);
  }
  return { ...MODEL_ANALYTICS_FALLBACK, source: 'offline-snapshot' };
};

// ─────────────────────────────────────────────────────
// Authentication API helpers (FastAPI + offline marker)
// ─────────────────────────────────────────────────────
async function authFetch(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUTS.auth);
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.detail || `Authentication error (HTTP ${res.status})`);
      err.isHttpError = true;
      err.status = res.status;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(timeoutId);
  }
}

export const authRegisterApi = (payload) =>
  authFetch('/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

export const authLoginApi = (email, password) =>
  authFetch('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

export const authLogoutApi = (token) =>
  authFetch('/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });

export const authMeApi = (token) =>
  authFetch('/auth/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });

export const authUpdateProfileApi = (token, updates) =>
  authFetch('/auth/profile', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(updates),
  });

export const authChangePasswordApi = (token, currentPassword, newPassword) =>
  authFetch('/auth/password', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });

// ─────────────────────────────────────────────────────
// Database Sync API helpers (PostgreSQL / SQLite backend)
// ─────────────────────────────────────────────────────
function authedJson(path, token, method = 'GET', body) {
  const headers = { Authorization: `Bearer ${token}` };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  return authFetch(path, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

export const fetchPredictionsApi = (token) => authedJson('/api/predictions', token, 'GET');
export const createPredictionApi = (token, pred) => authedJson('/api/predictions', token, 'POST', pred);
export const deletePredictionApi = (token, id) =>
  authedJson(`/api/predictions/${encodeURIComponent(id)}`, token, 'DELETE');
export const bulkDeletePredictionsApi = (token, ids) =>
  authedJson('/api/predictions/bulk-delete', token, 'POST', { ids });
export const clearPredictionsApi = (token) => authedJson('/api/predictions', token, 'DELETE');

export const fetchCoursesApi = (token) => authedJson('/api/courses', token, 'GET');
export const createCourseApi = (token, course) => authedJson('/api/courses', token, 'POST', course);
export const updateCourseApi = (token, id, course) =>
  authedJson(`/api/courses/${encodeURIComponent(id)}`, token, 'PUT', course);
export const deleteCourseApi = (token, id) =>
  authedJson(`/api/courses/${encodeURIComponent(id)}`, token, 'DELETE');

export const fetchProfileBentoApi = (token) => authedJson('/api/profile/bento', token, 'GET');
export const saveProfileBentoApi = (token, payload) =>
  authedJson('/api/profile/bento', token, 'PUT', payload);
export const resetProfileBentoApi = (token) => authedJson('/api/profile/bento', token, 'DELETE');
