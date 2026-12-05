// LocalStorage + PostgreSQL/SQLite Sync persistence service for Smart-Perf
import {
  fetchPredictionsApi,
  createPredictionApi,
  deletePredictionApi,
  bulkDeletePredictionsApi,
  clearPredictionsApi,
  fetchCoursesApi,
  createCourseApi,
  updateCourseApi,
  deleteCourseApi,
  fetchProfileBentoApi,
  saveProfileBentoApi,
  resetProfileBentoApi,
} from './api';

const STORAGE_KEYS = {
  SESSION: 'smartperf_session',
  LEGACY_SCORESMART_SESSION: 'scoresmart_session',
  ACCOUNTS: 'smartperf_accounts',
  LEGACY_SCORESMART_ACCOUNTS: 'scoresmart_accounts',
  USER: 'smartperf_user',
  LEGACY_SCORESMART_USER: 'scoresmart_user',
  LEGACY_USER: 'edupredict_user',
  PREDICTIONS: 'smartperf_predictions',
  LEGACY_PREDICTIONS: 'edupredict_predictions',
  THEME: 'smartperf_theme',
  LEGACY_THEME: 'edupredict_theme',
};

function getMigratedItem(primaryKey, legacyKey) {
  const current = localStorage.getItem(primaryKey);
  if (current !== null) return current;
  if (!legacyKey) return null;
  const legacy = localStorage.getItem(legacyKey);
  if (legacy !== null) {
    localStorage.setItem(primaryKey, legacy);
    return legacy;
  }
  return null;
}

function createSalt() {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const arr = new Uint8Array(16);
    window.crypto.getRandomValues(arr);
    return Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

async function hashSecret(secret, salt) {
  const input = `${salt}:${secret}`;
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const data = new TextEncoder().encode(input);
    const digest = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Portable deterministic fallback for non-secure HTTP origins
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
}

function getLocalAccounts() {
  try {
    const raw = getMigratedItem(STORAGE_KEYS.ACCOUNTS, STORAGE_KEYS.LEGACY_SCORESMART_ACCOUNTS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(accounts) {
  localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
}

function runServerSync(task) {
  try {
    const active = storage.getSession();
    if (active?.source === 'fastapi' && active?.token) {
      Promise.resolve(task(active.token)).catch((err) => {
        console.warn('Database background sync skipped:', err?.message || err);
      });
    }
  } catch {
    // Offline fallback stays local
  }
}

export const storage = {
  /**
   * Returns active authenticated session `{ token, user, source, isDemo }` or `null`.
   * Legacy un-tokenized user entries are cleared so users are never auto-logged in.
   */
  getSession: () => {
    try {
      const raw = getMigratedItem(STORAGE_KEYS.SESSION, STORAGE_KEYS.LEGACY_SCORESMART_SESSION);
      if (!raw) {
        localStorage.removeItem(STORAGE_KEYS.LEGACY_USER);
        localStorage.removeItem(STORAGE_KEYS.LEGACY_SCORESMART_USER);
        localStorage.removeItem(STORAGE_KEYS.USER);
        return null;
      }
      const parsed = JSON.parse(raw);
      if (!parsed?.token || !parsed?.user?.email) {
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  },

  setSession: (session) => {
    try {
      if (!session) {
        storage.clearSession();
        return;
      }
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(session.user));
    } catch (e) {
      console.error('Failed saving session', e);
    }
  },

  clearSession: () => {
    try {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
      localStorage.removeItem(STORAGE_KEYS.LEGACY_SCORESMART_SESSION);
      localStorage.removeItem(STORAGE_KEYS.USER);
      localStorage.removeItem(STORAGE_KEYS.LEGACY_SCORESMART_USER);
      localStorage.removeItem(STORAGE_KEYS.LEGACY_USER);
    } catch (e) {
      console.error('Failed clearing session', e);
    }
  },

  getUser: () => {
    return storage.getSession()?.user || null;
  },

  setUser: (user) => {
    const session = storage.getSession();
    if (!session || !user) return;
    storage.setSession({ ...session, user });
  },

  clearUser: () => {
    storage.clearSession();
  },

  // Offline local account registry (mirrors FastAPI SQLite auth when backend is offline)
  registerLocalAccount: async ({ fullName, email, password, age = 20, major = 'STEM', currentYear = '2nd Year' }) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const accounts = getLocalAccounts();
    if (accounts.some((acc) => acc.email === cleanEmail)) {
      throw new Error('An account with this email already exists. Please sign in instead.');
    }

    const salt = createSalt();
    const passwordHash = await hashSecret(password, salt);
    const newUser = {
      id: Date.now(),
      name: (fullName || 'Student User').trim(),
      email: cleanEmail,
      age: Math.min(30, Math.max(15, parseInt(age, 10) || 20)),
      major: major || 'STEM',
      currentYear: currentYear || '2nd Year',
      joinedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      tagline: 'Optimizing academic trajectory & model accuracy'
    };

    accounts.push({ ...newUser, salt, passwordHash });
    saveLocalAccounts(accounts);

    const token = `local-${createSalt()}`;
    return { token, user: newUser };
  },

  loginLocalAccount: async (email, password) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const accounts = getLocalAccounts();
    const account = accounts.find((acc) => acc.email === cleanEmail);
    if (!account) {
      throw new Error('Account not found. Please register a new account first.');
    }

    const candidateHash = await hashSecret(password, account.salt);
    if (candidateHash !== account.passwordHash) {
      throw new Error('Invalid email or password.');
    }

    const { salt: _s, passwordHash: _h, ...safeUser } = account;
    const token = `local-${createSalt()}`;
    return { token, user: safeUser };
  },

  updateLocalAccountProfile: (email, updatedFields) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const accounts = getLocalAccounts();
    const idx = accounts.findIndex((acc) => acc.email === cleanEmail);
    if (idx === -1) return null;
    const { salt, passwordHash, ...currentUser } = accounts[idx];
    const updatedUser = { ...currentUser, ...updatedFields };
    accounts[idx] = { ...updatedUser, salt, passwordHash };
    saveLocalAccounts(accounts);
    return updatedUser;
  },

  changeLocalAccountPassword: async (email, currentPassword, newPassword) => {
    const cleanEmail = (email || '').trim().toLowerCase();
    const accounts = getLocalAccounts();
    const idx = accounts.findIndex((acc) => acc.email === cleanEmail);
    if (idx === -1) {
      throw new Error('Demo sessions cannot modify password. Register a student account first.');
    }
    const currentHash = await hashSecret(currentPassword, accounts[idx].salt);
    if (currentHash !== accounts[idx].passwordHash) {
      throw new Error('Current password is incorrect.');
    }
    const newSalt = createSalt();
    accounts[idx].salt = newSalt;
    accounts[idx].passwordHash = await hashSecret(newPassword, newSalt);
    saveLocalAccounts(accounts);
    return true;
  },

  getPredictions: (userEmail) => {
    try {
      const email = userEmail || storage.getSession()?.user?.email;
      const key = email ? `smartperf_predictions_${email.toLowerCase()}` : STORAGE_KEYS.PREDICTIONS;
      const legacyKey = email ? `scoresmart_predictions_${email.toLowerCase()}` : 'scoresmart_predictions';
      const raw = getMigratedItem(key, legacyKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  savePrediction: (pred, userEmail) => {
    const email = userEmail || storage.getSession()?.user?.email;
    const key = email ? `smartperf_predictions_${email.toLowerCase()}` : STORAGE_KEYS.PREDICTIONS;
    const list = storage.getPredictions(email);
    const newEntry = {
      ...pred,
      id: pred.id || `pred-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: pred.timestamp || new Date().toISOString()
    };
    const updated = [newEntry, ...list];
    localStorage.setItem(key, JSON.stringify(updated));
    runServerSync((token) => createPredictionApi(token, newEntry));
    return updated;
  },

  deletePrediction: (id, userEmail) => {
    const email = userEmail || storage.getSession()?.user?.email;
    const key = email ? `smartperf_predictions_${email.toLowerCase()}` : STORAGE_KEYS.PREDICTIONS;
    const list = storage.getPredictions(email);
    const updated = list.filter((item) => item.id !== id);
    localStorage.setItem(key, JSON.stringify(updated));
    runServerSync((token) => deletePredictionApi(token, id));
    return updated;
  },

  deletePredictions: (ids, userEmail) => {
    const email = userEmail || storage.getSession()?.user?.email;
    const key = email ? `smartperf_predictions_${email.toLowerCase()}` : STORAGE_KEYS.PREDICTIONS;
    const idSet = new Set(ids);
    const list = storage.getPredictions(email);
    const updated = list.filter((item) => !idSet.has(item.id));
    localStorage.setItem(key, JSON.stringify(updated));
    runServerSync((token) => bulkDeletePredictionsApi(token, ids));
    return updated;
  },

  clearAllPredictions: (userEmail) => {
    const email = userEmail || storage.getSession()?.user?.email;
    const key = email ? `smartperf_predictions_${email.toLowerCase()}` : STORAGE_KEYS.PREDICTIONS;
    const legacyKey = email ? `scoresmart_predictions_${email.toLowerCase()}` : 'scoresmart_predictions';
    localStorage.setItem(key, JSON.stringify([]));
    localStorage.removeItem(legacyKey);
    runServerSync((token) => clearPredictionsApi(token));
    return [];
  },

  // Per-user Courses storage (returns [] until user adds their own courses)
  getCourses: (userEmail) => {
    try {
      const key = userEmail ? `smartperf_courses_${userEmail.toLowerCase()}` : 'smartperf_courses_guest';
      const legacyKey = userEmail ? `scoresmart_courses_${userEmail.toLowerCase()}` : 'scoresmart_courses_guest';
      const raw = getMigratedItem(key, legacyKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveCourses: (courses, userEmail) => {
    const key = userEmail ? `smartperf_courses_${userEmail.toLowerCase()}` : 'smartperf_courses_guest';
    localStorage.setItem(key, JSON.stringify(courses));
    return courses;
  },

  addCourse: (course, userEmail) => {
    const list = storage.getCourses(userEmail);
    const entry = {
      ...course,
      id: course.id || `course-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      updatedAt: new Date().toISOString()
    };
    const updated = [entry, ...list];
    storage.saveCourses(updated, userEmail);
    runServerSync((token) => createCourseApi(token, entry));
    return updated;
  },

  updateCourse: (courseId, updates, userEmail) => {
    const list = storage.getCourses(userEmail);
    let updatedCourse = null;
    const updated = list.map((c) => {
      if (c.id === courseId) {
        updatedCourse = { ...c, ...updates, updatedAt: new Date().toISOString() };
        return updatedCourse;
      }
      return c;
    });
    storage.saveCourses(updated, userEmail);
    if (updatedCourse) {
      runServerSync((token) => updateCourseApi(token, courseId, updatedCourse));
    }
    return updated;
  },

  deleteCourse: (courseId, userEmail) => {
    const list = storage.getCourses(userEmail);
    const updated = list.filter((c) => c.id !== courseId);
    storage.saveCourses(updated, userEmail);
    runServerSync((token) => deleteCourseApi(token, courseId));
    return updated;
  },

  // Per-user Profile Bento customization storage
  getProfileBento: (userEmail) => {
    try {
      const key = userEmail ? `smartperf_profile_bento_${userEmail.toLowerCase()}` : 'smartperf_profile_bento_guest';
      const legacyKey = userEmail ? `scoresmart_profile_bento_${userEmail.toLowerCase()}` : 'scoresmart_profile_bento_guest';
      const raw = getMigratedItem(key, legacyKey);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
      return null;
    }
  },

  saveProfileBento: (prefs, userEmail, pinned) => {
    const key = userEmail ? `smartperf_profile_bento_${userEmail.toLowerCase()}` : 'smartperf_profile_bento_guest';
    localStorage.setItem(key, JSON.stringify(prefs));
    const isPinned =
      pinned !== undefined
        ? Boolean(pinned)
        : (localStorage.getItem('smartperf_pinned_profile') ?? localStorage.getItem('scoresmart_pinned_profile')) === 'true';
    runServerSync((token) => saveProfileBentoApi(token, { prefs, pinned: isPinned }));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('smartperf:profile-bento-updated'));
    }
    return prefs;
  },

  resetProfileBento: (userEmail) => {
    const key = userEmail ? `smartperf_profile_bento_${userEmail.toLowerCase()}` : 'smartperf_profile_bento_guest';
    const legacyKey = userEmail ? `scoresmart_profile_bento_${userEmail.toLowerCase()}` : 'scoresmart_profile_bento_guest';
    localStorage.removeItem(key);
    localStorage.removeItem(legacyKey);
    runServerSync((token) => resetProfileBentoApi(token));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('smartperf:profile-bento-updated'));
    }
    return null;
  },

  syncFromServer: async (token, userEmail) => {
    if (!token || !userEmail) return;
    try {
      const [predRes, courseRes, bentoRes] = await Promise.all([
        fetchPredictionsApi(token),
        fetchCoursesApi(token),
        fetchProfileBentoApi(token),
      ]);

      const emailLower = userEmail.toLowerCase();
      const predKey = `smartperf_predictions_${emailLower}`;
      const courseKey = `smartperf_courses_${emailLower}`;
      const bentoKey = `smartperf_profile_bento_${emailLower}`;

      const serverPreds = Array.isArray(predRes?.predictions) ? predRes.predictions : [];
      const localPreds = storage.getPredictions(userEmail);
      if (serverPreds.length > 0) {
        localStorage.setItem(predKey, JSON.stringify(serverPreds));
      } else if (localPreds.length > 0) {
        await Promise.all(localPreds.map((p) => createPredictionApi(token, p).catch(() => null)));
      }

      const serverCourses = Array.isArray(courseRes?.courses) ? courseRes.courses : [];
      const localCourses = storage.getCourses(userEmail);
      if (serverCourses.length > 0) {
        localStorage.setItem(courseKey, JSON.stringify(serverCourses));
      } else if (localCourses.length > 0) {
        await Promise.all(localCourses.map((c) => createCourseApi(token, c).catch(() => null)));
      }

      if (bentoRes?.prefs && typeof bentoRes.prefs === 'object') {
        localStorage.setItem(bentoKey, JSON.stringify(bentoRes.prefs));
        localStorage.setItem('smartperf_pinned_profile', String(Boolean(bentoRes.pinned)));
      } else {
        const localBento = storage.getProfileBento(userEmail);
        const localPinned = localStorage.getItem('smartperf_pinned_profile') === 'true';
        if (localBento) {
          await saveProfileBentoApi(token, { prefs: localBento, pinned: localPinned }).catch(() => null);
        }
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('smartperf:data-synced'));
        window.dispatchEvent(new Event('smartperf:profile-bento-updated'));
      }
    } catch (err) {
      console.warn('Initial database sync failed; keeping local cache:', err?.message || err);
    }
  }
};
