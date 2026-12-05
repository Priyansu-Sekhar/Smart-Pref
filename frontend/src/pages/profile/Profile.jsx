import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { storage } from '../../services/storage';
import Modal from '../../components/ui/Modal';
import {
  DEFAULT_AVATAR_PRESETS,
  isPresetAvatar,
  resolveAvatarSrc,
} from '../../utils/avatars';
import {
  Trash2,
  Check,
  AlertTriangle,
  Bookmark,
  ArrowUpRight,
  Sun,
  Moon,
  Plus,
  LogOut,
  Lock,
  Pencil,
  RotateCcw,
  Upload,
  X
} from 'lucide-react';

const DEFAULT_STACK_TOOLS = [
  { name: 'Python', short: 'Py' },
  { name: 'Scikit-Learn', short: 'RF' },
  { name: 'FastAPI', short: 'FA' },
  { name: 'React Vite', short: 'Re' },
];

const DEFAULT_BENTO_PREFS = {
  badgeLabel: 'Smart-Perf ID',
  greetingPrefix: "HELLO: I'M",
  showClock: true,
  avatarMode: 'photo', // 'photo' | 'initials'
  avatarUrl: '',
  grayscalePortrait: true,
  forecastLabel: 'Score Forecast ⚡',
  forecastHeadline: '',
  forecastLink: '/predict',
  statusLabel: 'Status',
  statusMode: 'auto', // 'auto' | 'custom'
  statusText: 'EXAM PREP',
  statusColor: 'emerald', // 'emerald' | 'amber' | 'blue' | 'rose'
  themeLightPrompt: 'SWITCH TO DARK MODE.',
  themeDarkPrompt: 'SWITCH TO LIGHT MODE.',
  simLabel: 'Simulations',
  simHeadline: '',
  simLink: '/history',
  analyticsLabel: 'Analytics',
  analyticsHeadline: 'DEEP INSIGHTS',
  analyticsLink: '/analytics',
  coursesLabel: 'Courses',
  coursesHeadline: 'MY SUBJECTS, EXAMS & GRADES.',
  standingLabel: 'Standing & Study Target',
  targetScore: 90,
  targetStudyHours: 7.0,
  standingNote: '',
  stackLabel: 'Prediction Stack',
  stackHeadline: 'MY AI MODEL STACK',
  stackTools: DEFAULT_STACK_TOOLS,
};

function mergeBentoPrefs(saved) {
  if (!saved || typeof saved !== 'object') return DEFAULT_BENTO_PREFS;
  return {
    ...DEFAULT_BENTO_PREFS,
    ...saved,
    stackTools:
      Array.isArray(saved.stackTools) && saved.stackTools.length > 0
        ? saved.stackTools
        : DEFAULT_STACK_TOOLS,
  };
}

const STATUS_DOT_CLASSES = {
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-500',
  blue: 'bg-blue-500',
  rose: 'bg-rose-500',
};

const ROUTE_OPTIONS = [
  { value: '/predict', label: 'Score Predictor (/predict)' },
  { value: '/courses', label: 'My Courses (/courses)' },
  { value: '/history', label: 'Prediction History (/history)' },
  { value: '/analytics', label: 'Analytics & Insights (/analytics)' },
  { value: '/dashboard', label: 'Student Dashboard (/dashboard)' },
];

export default function Profile() {
  const { user, session, updateProfile, changePassword, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: user?.name || 'Student User',
    email: user?.email || 'student@university.edu',
    age: user?.age || 20,
    major: user?.major || 'STEM',
    currentYear: user?.currentYear || '2nd Year',
    tagline: user?.tagline || 'Optimizing academic trajectory & model accuracy',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || 'Student User',
        email: user.email || 'student@university.edu',
        age: user.age || 20,
        major: user.major || 'STEM',
        currentYear: user.currentYear || '2nd Year',
        tagline: user.tagline || 'Optimizing academic trajectory & model accuracy',
      });
    }
  }, [user]);

  const [bentoPrefs, setBentoPrefs] = useState(() => mergeBentoPrefs(storage.getProfileBento(user?.email)));
  const [editMode, setEditMode] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [draft, setDraft] = useState({});
  const [modalError, setModalError] = useState('');
  const [newTool, setNewTool] = useState({ name: '', short: '' });

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(timer);
  }, []);

  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [isBookmarked, setIsBookmarked] = useState(() => {
    const val = localStorage.getItem('smartperf_pinned_profile') ?? localStorage.getItem('scoresmart_pinned_profile');
    return val === 'true';
  });
  const [avatarError, setAvatarError] = useState(false);
  const [passSaved, setPassSaved] = useState(false);
  const [passError, setPassError] = useState('');
  const [historyCleared, setHistoryCleared] = useState(false);
  const [bentoSavedBanner, setBentoSavedBanner] = useState(false);

  const [predictions, setPredictions] = useState(() => storage.getPredictions(user?.email));
  const [courses, setCourses] = useState(() => storage.getCourses(user?.email));

  useEffect(() => {
    const syncData = () => {
      setPredictions(storage.getPredictions(user?.email));
      setCourses(storage.getCourses(user?.email));
      setBentoPrefs(mergeBentoPrefs(storage.getProfileBento(user?.email)));
    };
    syncData();
    window.addEventListener('smartperf:data-synced', syncData);
    window.addEventListener('focus', syncData);
    window.addEventListener('storage', syncData);
    return () => {
      window.removeEventListener('smartperf:data-synced', syncData);
      window.removeEventListener('focus', syncData);
      window.removeEventListener('storage', syncData);
    };
  }, [user?.email]);

  const latestPrediction = predictions[0] || null;
  const predictedScore = latestPrediction ? Number(latestPrediction.predicted_score) : null;
  const predictedGrade = latestPrediction ? latestPrediction.predicted_grade : null;

  const avgStudyHours = useMemo(() => {
    const withInputs = predictions.filter((p) => p.inputs?.study_hours !== undefined);
    if (!withInputs.length) {
      const courseInputs = courses.filter((c) => c.inputs?.study_hours !== undefined);
      if (!courseInputs.length) return null;
      const sum = courseInputs.reduce((acc, c) => acc + Number(c.inputs.study_hours || 0), 0);
      return (sum / courseInputs.length).toFixed(1);
    }
    const sum = withInputs.reduce((acc, p) => acc + Number(p.inputs.study_hours || 0), 0);
    return (sum / withInputs.length).toFixed(1);
  }, [predictions, courses]);

  const courseAvgScore = useMemo(() => {
    const scored = courses.filter((c) => c.predicted_score !== undefined && c.predicted_score !== null);
    if (!scored.length) return null;
    const sum = scored.reduce((acc, c) => acc + Number(c.predicted_score), 0);
    return (sum / scored.length).toFixed(1);
  }, [courses]);

  const displayScore = predictedScore !== null ? predictedScore : courseAvgScore;
  const standingScoreDisplay = displayScore !== null ? `${displayScore}%` : '--';
  const studyCadenceDisplay = avgStudyHours !== null ? `${avgStudyHours}h/day` : '--';

  const dayLabel = now.toLocaleDateString('en-US', { weekday: 'long' });
  const timeLabel = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  const getInitials = (name) => {
    if (!name) return 'SS';
    return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
  };

  const persistBento = (nextPrefs) => {
    const merged = mergeBentoPrefs(nextPrefs);
    setBentoPrefs(merged);
    storage.saveProfileBento(merged, user?.email);
    setBentoSavedBanner(true);
    setTimeout(() => setBentoSavedBanner(false), 2200);
  };

  const handleToggleBookmark = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const next = !isBookmarked;
    setIsBookmarked(next);
    localStorage.setItem('smartperf_pinned_profile', String(next));
    storage.saveProfileBento(bentoPrefs, user?.email, next);
  };

  const openSectionEditor = (sectionKey, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setModalError('');
    setNewTool({ name: '', short: '' });
    if (sectionKey === 'hero') {
      setDraft({
        badgeLabel: bentoPrefs.badgeLabel,
        greetingPrefix: bentoPrefs.greetingPrefix,
        showClock: bentoPrefs.showClock,
        name: formData.name,
        email: formData.email,
        age: formData.age,
        major: formData.major,
        currentYear: formData.currentYear,
        tagline: formData.tagline,
      });
    } else if (sectionKey === 'portrait') {
      setDraft({
        avatarMode: bentoPrefs.avatarMode,
        avatarUrl: bentoPrefs.avatarUrl,
        grayscalePortrait: bentoPrefs.grayscalePortrait,
        isBookmarked,
      });
    } else if (sectionKey === 'forecast') {
      setDraft({
        forecastLabel: bentoPrefs.forecastLabel,
        forecastHeadline: bentoPrefs.forecastHeadline,
        forecastLink: bentoPrefs.forecastLink,
      });
    } else if (sectionKey === 'status') {
      setDraft({
        statusLabel: bentoPrefs.statusLabel,
        statusMode: bentoPrefs.statusMode,
        statusText: bentoPrefs.statusText,
        statusColor: bentoPrefs.statusColor,
      });
    } else if (sectionKey === 'theme') {
      setDraft({
        themeLightPrompt: bentoPrefs.themeLightPrompt,
        themeDarkPrompt: bentoPrefs.themeDarkPrompt,
      });
    } else if (sectionKey === 'simulations') {
      setDraft({
        simLabel: bentoPrefs.simLabel,
        simHeadline: bentoPrefs.simHeadline,
        simLink: bentoPrefs.simLink,
      });
    } else if (sectionKey === 'analytics') {
      setDraft({
        analyticsLabel: bentoPrefs.analyticsLabel,
        analyticsHeadline: bentoPrefs.analyticsHeadline,
        analyticsLink: bentoPrefs.analyticsLink,
      });
    } else if (sectionKey === 'courses') {
      setDraft({
        coursesLabel: bentoPrefs.coursesLabel,
        coursesHeadline: bentoPrefs.coursesHeadline,
      });
    } else if (sectionKey === 'standing') {
      setDraft({
        standingLabel: bentoPrefs.standingLabel,
        targetScore: bentoPrefs.targetScore,
        targetStudyHours: bentoPrefs.targetStudyHours,
        standingNote: bentoPrefs.standingNote,
      });
    } else if (sectionKey === 'stack') {
      setDraft({
        stackLabel: bentoPrefs.stackLabel,
        stackHeadline: bentoPrefs.stackHeadline,
        stackTools: bentoPrefs.stackTools.map((t) => ({ ...t })),
      });
    }
    setEditingSection(sectionKey);
  };

  const handleSaveSectionModal = async (e) => {
    e.preventDefault();
    setModalError('');

    if (editingSection === 'hero') {
      if (!draft.name?.trim() || !draft.email?.trim()) {
        setModalError('Name and email are required.');
        return;
      }
      const nextForm = {
        name: draft.name.trim(),
        email: draft.email.trim(),
        age: Math.min(30, Math.max(15, parseInt(draft.age, 10) || 20)),
        major: draft.major || 'STEM',
        currentYear: draft.currentYear || '2nd Year',
        tagline: draft.tagline?.trim() || 'Optimizing academic trajectory & model accuracy',
      };
      setFormData(nextForm);
      await updateProfile(nextForm);
      persistBento({
        ...bentoPrefs,
        badgeLabel: draft.badgeLabel?.trim() || 'Smart-Perf ID',
        greetingPrefix: draft.greetingPrefix?.trim() || "HELLO: I'M",
        showClock: Boolean(draft.showClock),
      });
    } else if (editingSection === 'portrait') {
      setAvatarError(false);
      setIsBookmarked(Boolean(draft.isBookmarked));
      localStorage.setItem('smartperf_pinned_profile', String(Boolean(draft.isBookmarked)));
      persistBento({
        ...bentoPrefs,
        avatarMode: draft.avatarMode || 'photo',
        avatarUrl: (draft.avatarUrl || '').trim(),
        grayscalePortrait: Boolean(draft.grayscalePortrait),
      });
    } else if (editingSection === 'standing') {
      persistBento({
        ...bentoPrefs,
        standingLabel: draft.standingLabel?.trim() || DEFAULT_BENTO_PREFS.standingLabel,
        targetScore: Math.min(100, Math.max(40, Number(draft.targetScore) || 90)),
        targetStudyHours: Math.min(16, Math.max(1, Number(draft.targetStudyHours) || 7.0)),
        standingNote: (draft.standingNote || '').trim(),
      });
    } else if (editingSection === 'stack') {
      if (!draft.stackTools || draft.stackTools.length === 0) {
        setModalError('Keep at least one tool badge in your stack.');
        return;
      }
      persistBento({
        ...bentoPrefs,
        stackLabel: draft.stackLabel?.trim() || DEFAULT_BENTO_PREFS.stackLabel,
        stackHeadline: draft.stackHeadline?.trim() || DEFAULT_BENTO_PREFS.stackHeadline,
        stackTools: draft.stackTools,
      });
    } else {
      persistBento({ ...bentoPrefs, ...draft });
    }

    setEditingSection(null);
  };

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setModalError('Please choose an image smaller than 1.5 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setModalError('');
      setAvatarError(false);
      setDraft((prev) => ({
        ...prev,
        avatarMode: 'photo',
        avatarUrl: String(reader.result || ''),
      }));
    };
    reader.readAsDataURL(file);
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPassError('');
    if (passwords.newPass.length < 6) {
      setPassError('New password must be at least 6 characters.');
      return;
    }
    if (passwords.newPass !== passwords.confirm) {
      setPassError('New passwords do not match.');
      return;
    }
    const res = await changePassword(passwords.current, passwords.newPass);
    if (!res?.ok) {
      setPassError(res?.error || 'Could not update password.');
      return;
    }
    setPassSaved(true);
    setPasswords({ current: '', newPass: '', confirm: '' });
    setTimeout(() => setPassSaved(false), 2500);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all your prediction history? This action cannot be undone.')) {
      storage.clearAllPredictions(user?.email);
      setPredictions([]);
      setHistoryCleared(true);
      setTimeout(() => setHistoryCleared(false), 3000);
    }
  };

  const handleResetBento = () => {
    if (window.confirm('Reset all Bento profile card customizations back to default?')) {
      storage.resetProfileBento(user?.email);
      setBentoPrefs(DEFAULT_BENTO_PREFS);
      setAvatarError(false);
      setBentoSavedBanner(true);
      setTimeout(() => setBentoSavedBanner(false), 2200);
    }
  };

  const renderEditButton = (sectionKey, label = 'Edit section') => (
    <button
      type="button"
      onClick={(e) => openSectionEditor(sectionKey, e)}
      title={label}
      aria-label={label}
      className={`inline-flex items-center gap-1 rounded-full border text-[10px] font-mono font-bold transition z-20 ${
        editMode
          ? 'px-2.5 py-1 bg-[#111215] text-white border-[#111215] dark:bg-white dark:text-[#111215] dark:border-white shadow-sm opacity-100'
          : 'p-1.5 bg-white/85 dark:bg-[#14151E]/90 text-gray-700 dark:text-gray-200 border-black/10 dark:border-white/15 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:scale-105'
      }`}
    >
      <Pencil className="w-3 h-3" />
      {editMode && <span>Edit</span>}
    </button>
  );

  const activeStatusDisplay =
    bentoPrefs.statusMode === 'custom' && bentoPrefs.statusText?.trim()
      ? bentoPrefs.statusText.toUpperCase()
      : isBookmarked
        ? 'HONORS PINNED'
        : predictedGrade
          ? `GRADE ${predictedGrade}`
          : 'ACTIVE';

  const statusDotClass = STATUS_DOT_CLASSES[bentoPrefs.statusColor] || STATUS_DOT_CLASSES.emerald;
  const featuredCourses = courses.slice(0, 3);
  const portraitSrc = resolveAvatarSrc(bentoPrefs.avatarUrl);

  const SECTION_MODAL_TITLES = {
    hero: 'Edit Hero Identity Card',
    portrait: 'Edit Portrait & Pin Badge',
    forecast: 'Edit Score Forecast Tile',
    status: 'Edit Status Tile',
    theme: 'Edit Theme Toggle Tile',
    simulations: 'Edit Simulations Tile',
    analytics: 'Edit Analytics Tile',
    courses: 'Edit Courses Card',
    standing: 'Edit Standing & Study Targets',
    stack: 'Edit AI Model Stack',
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Page Title & Customize Mode Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111215] dark:text-white tracking-tight">
            My Student Profile
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Hover any card or turn on Edit Mode to customize every section of your profile.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          {bentoSavedBanner && (
            <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 px-2">
              <Check className="w-3.5 h-3.5" /> Saved
            </span>
          )}
          <button
            type="button"
            onClick={() => setEditMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition ${
              editMode
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm'
                : 'bg-white dark:bg-[#14151E] border-gray-200 dark:border-white/15 text-[#111215] dark:text-white hover:bg-gray-50 dark:hover:bg-white/5'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>{editMode ? 'Done Editing' : 'Edit All Sections'}</span>
          </button>
        </div>
      </div>

      {/* BENTO PORTFOLIO / STUDENT IDENTITY FRAME */}
      <div className="rounded-[28px] sm:rounded-[34px] p-2 sm:p-2.5 bg-[#0C0D11] dark:bg-[#050608] shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2 sm:gap-2.5">
          {/* 1. HERO IDENTITY TILE (Left 6 cols) */}
          <div
            className={`group md:col-span-6 relative rounded-[22px] sm:rounded-[24px] p-5 sm:p-7 bg-gradient-to-br from-[#F2F2F4] via-[#E6E6E9] to-[#D8D8DD] dark:from-[#1B1D26] dark:via-[#161820] dark:to-[#111319] flex flex-col justify-between min-h-[300px] sm:min-h-[345px] overflow-hidden ${
              editMode ? 'ring-2 ring-emerald-500/70' : ''
            }`}
          >
            <div className="pointer-events-none absolute -right-10 bottom-6 w-52 h-52 rounded-full bg-white/60 dark:bg-white/[0.04] blur-2xl" />

            <div className="relative z-10 flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#111215] dark:bg-white text-white dark:text-[#111215] flex items-center justify-center font-black text-xs tracking-tighter shadow-xs">
                  {getInitials(formData.name)}
                </div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-gray-500 dark:text-gray-400">
                  {bentoPrefs.badgeLabel}
                </span>
              </div>

              <div className="flex items-start gap-2">
                {bentoPrefs.showClock && (
                  <div className="text-right font-mono leading-tight">
                    <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">{dayLabel}</p>
                    <p className="text-lg sm:text-xl font-bold text-[#111215] dark:text-white tracking-tight">
                      {timeLabel}
                    </p>
                  </div>
                )}
                {renderEditButton('hero', 'Edit Hero Identity')}
              </div>
            </div>

            <div className="relative z-10 my-6 space-y-1.5 font-mono uppercase">
              <p className="text-base sm:text-xl font-bold text-[#111215] dark:text-white tracking-wide leading-snug">
                {bentoPrefs.greetingPrefix} {formData.name.toUpperCase()} 👋
              </p>
              <p className="text-sm sm:text-base font-semibold text-gray-800 dark:text-gray-200 tracking-wide leading-snug">
                {formData.major.toUpperCase()} STUDENT · {formData.currentYear.toUpperCase()}
              </p>
              <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400 tracking-wide leading-snug">
                &amp; {formData.tagline.toUpperCase()}.
              </p>
            </div>

            <div className="relative z-10 grid grid-cols-2 gap-x-6 gap-y-1.5 text-[10px] sm:text-[10.5px] font-mono uppercase tracking-wider text-gray-700 dark:text-gray-300">
              <div className="truncate" title={formData.email}>
                <span className="text-gray-400 mr-1.5">EMAIL</span>
                <span className="font-semibold text-[#111215] dark:text-white">{formData.email}</span>
              </div>
              <div>
                <Link to="/predict" className="hover:underline inline-flex items-center gap-1 font-semibold">
                  PREDICTOR <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>
              <div>
                <span className="text-gray-400 mr-1.5">AGE</span>
                <span className="font-semibold text-[#111215] dark:text-white">{formData.age} YRS</span>
              </div>
              <div>
                <Link to="/courses" className="hover:underline inline-flex items-center gap-1 font-semibold">
                  COURSES ({courses.length}) <ArrowUpRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>

          {/* 2. CENTER COLUMN: PORTRAIT + FORECAST CTA (3 cols) */}
          <div className="md:col-span-3 flex flex-col gap-2 sm:gap-2.5">
            {/* Portrait Tile */}
            <div
              className={`group relative rounded-[22px] sm:rounded-[24px] bg-[#ECECEE] dark:bg-[#191B24] overflow-hidden flex-1 min-h-[215px] flex items-center justify-center ${
                editMode ? 'ring-2 ring-emerald-500/70' : ''
              }`}
            >
              <div className="absolute top-3 left-3 z-20">{renderEditButton('portrait', 'Edit Portrait')}</div>

              <button
                type="button"
                onClick={handleToggleBookmark}
                aria-label="Pin Honors Profile"
                title={isBookmarked ? 'Honors Profile Pinned' : 'Pin Profile'}
                className={`absolute top-3 right-3 w-7 h-7 rounded-full border flex items-center justify-center transition z-20 ${
                  isBookmarked
                    ? 'bg-amber-400 border-amber-300 text-white'
                    : 'bg-white/80 dark:bg-black/30 border-black/10 dark:border-white/15 text-gray-600 dark:text-gray-300 hover:scale-105'
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
              </button>

              {bentoPrefs.avatarMode === 'photo' && !avatarError ? (
                <img
                  src={portraitSrc}
                  alt={formData.name}
                  onError={() => setAvatarError(true)}
                  className={`w-full h-full object-cover object-top transition-all duration-500 ${
                    bentoPrefs.grayscalePortrait ? 'grayscale-[25%] group-hover:grayscale-0' : ''
                  }`}
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-[#111215] dark:bg-white text-white dark:text-[#111215] font-mono font-black text-3xl flex items-center justify-center">
                  {getInitials(formData.name)}
                </div>
              )}
            </div>

            {/* Score Forecast Tile */}
            <Link
              to={bentoPrefs.forecastLink || '/predict'}
              className={`group relative rounded-[22px] sm:rounded-[24px] p-4 sm:p-5 bg-[#EAEAECE6] hover:bg-[#E1E1E6] dark:bg-[#181A23] dark:hover:bg-[#1E212B] transition flex flex-col justify-between min-h-[120px] ${
                editMode ? 'ring-2 ring-emerald-500/70' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400 truncate">
                  {bentoPrefs.forecastLabel}
                </span>
                {renderEditButton('forecast', 'Edit Forecast Tile')}
              </div>

              <div className="flex items-end justify-between gap-2 mt-3">
                <p className="font-mono text-xs sm:text-[13px] font-bold text-[#111215] dark:text-white uppercase leading-snug">
                  {bentoPrefs.forecastHeadline?.trim()
                    ? bentoPrefs.forecastHeadline.toUpperCase()
                    : predictedGrade
                      ? `GRADE ${predictedGrade} · ${predictedScore}%`
                      : "LET'S PREDICT YOUR SCORE"}
                </p>
                <span className="w-7 h-7 rounded-full border border-black/20 dark:border-white/20 flex items-center justify-center text-[#111215] dark:text-white shrink-0 group-hover:bg-[#111215] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#111215] transition">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          </div>

          {/* 3. RIGHT COLUMN: STATUS + DARK MODE + RUNS + ANALYTICS (3 cols) */}
          <div className="md:col-span-3 flex flex-col gap-2 sm:gap-2.5">
            {/* Status Tile */}
            <div
              className={`group relative rounded-[20px] sm:rounded-[22px] px-4 py-3.5 bg-[#EAEAECE6] dark:bg-[#181A23] flex items-center justify-between gap-2 ${
                editMode ? 'ring-2 ring-emerald-500/70' : ''
              }`}
            >
              <div className="min-w-0">
                <p className="text-[10.5px] text-gray-500 dark:text-gray-400 font-medium">
                  {bentoPrefs.statusLabel}
                </p>
                <p className="font-mono text-xs font-bold text-[#111215] dark:text-white uppercase flex items-center gap-1.5 mt-0.5 truncate">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${statusDotClass}`} />
                  <span className="truncate">{activeStatusDisplay}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => openSectionEditor('status', e)}
                title="Edit Status Tile"
                className={`w-7 h-7 rounded-full border flex items-center justify-center transition shrink-0 ${
                  editMode
                    ? 'bg-[#111215] text-white border-[#111215] dark:bg-white dark:text-[#111215]'
                    : 'border-black/15 dark:border-white/15 text-gray-700 dark:text-gray-200 hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                {editMode ? <Pencil className="w-3 h-3" /> : <Plus className="w-3.5 h-3.5" />}
              </button>
            </div>

            {/* Theme Toggle Tile */}
            <div
              role="button"
              tabIndex={0}
              onClick={toggleTheme}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleTheme();
                }
              }}
              className={`group relative rounded-[20px] sm:rounded-[22px] px-4 py-4 bg-[#63656B] hover:bg-[#56585F] dark:bg-[#EBEBED] dark:hover:bg-white text-white dark:text-[#111215] transition flex flex-col justify-between min-h-[100px] text-left cursor-pointer ${
                editMode ? 'ring-2 ring-emerald-500/70' : ''
              }`}
            >
              <div className="flex items-center justify-between w-full">
                {isDarkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                {renderEditButton('theme', 'Edit Theme Tile')}
              </div>
              <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider mt-4">
                {isDarkMode ? bentoPrefs.themeDarkPrompt : bentoPrefs.themeLightPrompt}
              </span>
            </div>

            {/* Simulations Tile */}
            <Link
              to={bentoPrefs.simLink || '/history'}
              className={`group relative rounded-[20px] sm:rounded-[22px] px-4 py-3.5 bg-[#EAEAECE6] hover:bg-[#E1E1E6] dark:bg-[#181A23] dark:hover:bg-[#1E212B] transition flex-1 flex flex-col justify-between min-h-[95px] ${
                editMode ? 'ring-2 ring-emerald-500/70' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  {bentoPrefs.simLabel}
                </span>
                {renderEditButton('simulations', 'Edit Simulations Tile')}
              </div>
              <div className="flex items-end justify-between gap-2 mt-2">
                <span className="font-mono text-xs sm:text-[13px] font-bold text-[#111215] dark:text-white uppercase">
                  {bentoPrefs.simHeadline?.trim()
                    ? bentoPrefs.simHeadline.toUpperCase()
                    : `VIEW MY RUNS (${predictions.length})`}
                </span>
                <span className="w-7 h-7 rounded-full border border-black/20 dark:border-white/20 flex items-center justify-center text-[#111215] dark:text-white shrink-0 group-hover:bg-[#111215] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#111215] transition">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>

            {/* Analytics Tile */}
            <Link
              to={bentoPrefs.analyticsLink || '/analytics'}
              className={`group relative rounded-[20px] sm:rounded-[22px] px-4 py-3 bg-[#EAEAECE6] hover:bg-[#E1E1E6] dark:bg-[#181A23] dark:hover:bg-[#1E212B] transition flex items-center justify-between gap-2 ${
                editMode ? 'ring-2 ring-emerald-500/70' : ''
              }`}
            >
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  {bentoPrefs.analyticsLabel}
                </p>
                <p className="font-mono text-[11px] font-bold text-[#111215] dark:text-white uppercase mt-0.5 truncate">
                  {bentoPrefs.analyticsHeadline}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {renderEditButton('analytics', 'Edit Analytics Tile')}
                <span className="w-7 h-7 rounded-full border border-black/20 dark:border-white/20 flex items-center justify-center text-[#111215] dark:text-white group-hover:bg-[#111215] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#111215] transition">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          </div>

          {/* 4. BOTTOM LEFT: ENROLLED COURSES (4 cols) */}
          <Link
            to="/courses"
            className={`group md:col-span-4 rounded-[22px] sm:rounded-[24px] p-5 bg-[#EAEAECE6] hover:bg-[#E1E1E6] dark:bg-[#181A23] dark:hover:bg-[#1E212B] transition flex flex-col justify-between min-h-[180px] ${
              editMode ? 'ring-2 ring-emerald-500/70' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  {bentoPrefs.coursesLabel}
                </span>
                <p className="font-mono text-xs sm:text-[13px] font-bold text-[#111215] dark:text-white uppercase mt-1 leading-snug">
                  {bentoPrefs.coursesHeadline}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {renderEditButton('courses', 'Edit Courses Card')}
                <span className="w-7 h-7 rounded-full border border-black/20 dark:border-white/20 flex items-center justify-center text-[#111215] dark:text-white group-hover:bg-[#111215] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#111215] transition">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-4">
              {featuredCourses.length > 0 ? (
                featuredCourses.map((course) => (
                  <div
                    key={course.id}
                    className="rounded-xl p-2.5 bg-white/75 dark:bg-white/[0.06] border border-black/5 dark:border-white/10 flex flex-col justify-between min-h-[68px]"
                  >
                    <span className="text-base leading-none">{course.symbol || '📚'}</span>
                    <div className="mt-1.5">
                      <p className="font-mono text-[10px] font-bold text-[#111215] dark:text-white truncate">
                        {course.code || course.title}
                      </p>
                      <p className="font-mono text-[9.5px] font-semibold text-emerald-700 dark:text-emerald-400">
                        {course.predicted_grade ? `Grade ${course.predicted_grade}` : `${course.credits || 3} cr`}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                ['Add', 'Enroll', 'Track'].map((slot, idx) => (
                  <div
                    key={slot}
                    className="rounded-xl p-2.5 bg-white/60 dark:bg-white/[0.04] border border-dashed border-gray-300 dark:border-white/15 flex flex-col items-center justify-center min-h-[68px] text-center"
                  >
                    <span className="font-mono text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase">
                      {idx === 0 ? '+ Course' : slot}
                    </span>
                  </div>
                ))
              )}
            </div>
          </Link>

          {/* 5. BOTTOM MIDDLE: STANDING & STUDY TARGET (4 cols) */}
          <Link
            to="/dashboard"
            className={`group md:col-span-4 rounded-[22px] sm:rounded-[24px] p-5 bg-[#EAEAECE6] hover:bg-[#E1E1E6] dark:bg-[#181A23] dark:hover:bg-[#1E212B] transition flex flex-col justify-between min-h-[180px] ${
              editMode ? 'ring-2 ring-emerald-500/70' : ''
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  {bentoPrefs.standingLabel}
                </span>
                {renderEditButton('standing', 'Edit Standing & Targets')}
              </div>
              <p className="font-mono text-xs sm:text-[13px] font-bold text-[#111215] dark:text-white uppercase mt-1 leading-snug">
                SCORE {standingScoreDisplay} / GOAL {bentoPrefs.targetScore}% · {studyCadenceDisplay}
              </p>
              <p className="text-[11px] text-gray-600 dark:text-gray-400 mt-2.5 leading-relaxed line-clamp-2">
                {bentoPrefs.standingNote?.trim()
                  ? bentoPrefs.standingNote
                  : latestPrediction?.advice ||
                    `Target ${bentoPrefs.targetStudyHours}h/day study pace — run a forecast in Smart-Perf AI to tailor exam advice.`}
              </p>
            </div>

            <div className="flex items-end justify-between mt-3">
              <span className="font-mono text-[10px] uppercase text-gray-500 dark:text-gray-400">
                TARGET: {bentoPrefs.targetStudyHours}H/DAY
              </span>
              <span className="w-7 h-7 rounded-full border border-black/20 dark:border-white/20 flex items-center justify-center text-[#111215] dark:text-white shrink-0 group-hover:bg-[#111215] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#111215] transition">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>

          {/* 6. BOTTOM RIGHT: AI STACK (4 cols) */}
          <div
            className={`group md:col-span-4 rounded-[22px] sm:rounded-[24px] p-5 bg-[#EAEAECE6] dark:bg-[#181A23] flex flex-col justify-between min-h-[180px] ${
              editMode ? 'ring-2 ring-emerald-500/70' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">
                  {bentoPrefs.stackLabel}
                </span>
                <p className="font-mono text-xs sm:text-[13px] font-bold text-[#111215] dark:text-white uppercase mt-1">
                  {bentoPrefs.stackHeadline}
                </p>
              </div>
              {renderEditButton('stack', 'Edit Model Stack Tools')}
            </div>

            <div className="grid grid-cols-4 gap-2 mt-4">
              {bentoPrefs.stackTools.slice(0, 4).map((tool, i) => (
                <div
                  key={`${tool.name}-${i}`}
                  title={tool.name}
                  className="aspect-square rounded-2xl border border-black/10 dark:border-white/10 shadow-xs bg-white/75 dark:bg-white/10 text-[#111215] dark:text-white flex flex-col items-center justify-center px-1"
                >
                  <span className="font-mono text-sm font-black tracking-tight">{tool.short}</span>
                  <span className="text-[8.5px] font-semibold opacity-70 mt-0.5 truncate max-w-full">
                    {tool.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION EDITOR MODAL (Supports editing every single Bento section above) */}
      <Modal
        isOpen={Boolean(editingSection)}
        onClose={() => setEditingSection(null)}
        title={SECTION_MODAL_TITLES[editingSection] || 'Edit Section'}
      >
        <form onSubmit={handleSaveSectionModal} className="space-y-4">
          {modalError && (
            <div className="p-3 rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300 text-xs font-semibold">
              {modalError}
            </div>
          )}

          {editingSection === 'hero' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                    Badge Label
                  </label>
                  <input
                    type="text"
                    value={draft.badgeLabel || ''}
                    onChange={(e) => setDraft({ ...draft, badgeLabel: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                    Greeting Prefix
                  </label>
                  <input
                    type="text"
                    value={draft.greetingPrefix || ''}
                    onChange={(e) => setDraft({ ...draft, greetingPrefix: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={draft.name || ''}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={draft.email || ''}
                    onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                    Major
                  </label>
                  <select
                    value={draft.major || 'STEM'}
                    onChange={(e) => setDraft({ ...draft, major: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                  >
                    <option value="STEM">STEM</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Data Science & AI">Data Science &amp; AI</option>
                    <option value="Business">Business</option>
                    <option value="Humanities">Humanities</option>
                    <option value="Arts">Arts</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                    Year
                  </label>
                  <select
                    value={draft.currentYear || '2nd Year'}
                    onChange={(e) => setDraft({ ...draft, currentYear: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                    Age
                  </label>
                  <input
                    type="number"
                    min="15"
                    max="30"
                    value={draft.age ?? 20}
                    onChange={(e) => setDraft({ ...draft, age: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Tagline / Academic Bio
                </label>
                <input
                  type="text"
                  value={draft.tagline || ''}
                  onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 pt-1">
                <input
                  type="checkbox"
                  checked={Boolean(draft.showClock)}
                  onChange={(e) => setDraft({ ...draft, showClock: e.target.checked })}
                  className="rounded border-gray-300"
                />
                <span>Show live weekday &amp; clock in top-right</span>
              </label>
            </div>
          )}

          {editingSection === 'portrait' && (
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1.5">
                  Display Style
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'photo', label: 'Profile Photo' },
                    { id: 'initials', label: 'Monogram Initials' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDraft({ ...draft, avatarMode: opt.id })}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                        draft.avatarMode === opt.id
                          ? 'bg-[#111215] text-white border-[#111215] dark:bg-white dark:text-[#111215]'
                          : 'bg-gray-50 dark:bg-[#1A1C24] border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1.5">
                  Default Avatar Options
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {DEFAULT_AVATAR_PRESETS.map((preset) => {
                    const active =
                      draft.avatarMode !== 'initials' &&
                      (draft.avatarUrl === preset.id ||
                        (!draft.avatarUrl && preset.id === DEFAULT_AVATAR_PRESETS[0].id));
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setAvatarError(false);
                          setDraft({ ...draft, avatarMode: 'photo', avatarUrl: preset.id });
                        }}
                        title={preset.label}
                        className={`group relative aspect-square rounded-2xl overflow-hidden border-2 transition ${
                          active
                            ? 'border-[#111215] dark:border-white ring-2 ring-[#111215]/20 dark:ring-white/25 scale-[1.02]'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-500'
                        }`}
                      >
                        <img
                          src={resolveAvatarSrc(preset.id)}
                          alt={preset.label}
                          className="w-full h-full object-cover object-top"
                        />
                        {active && (
                          <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#111215] dark:bg-white text-white dark:text-[#111215] flex items-center justify-center shadow-sm">
                            <Check className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1.5">
                  Upload Custom Photo (max 1.5 MB)
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 dark:bg-white/10 hover:bg-gray-200 dark:hover:bg-white/20 text-xs font-bold text-gray-800 dark:text-white cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Choose Image File</span>
                    <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                  </label>
                  {draft.avatarUrl && (
                    <button
                      type="button"
                      onClick={() => {
                        setAvatarError(false);
                        setDraft({ ...draft, avatarUrl: '', avatarMode: 'photo' });
                      }}
                      className="px-3 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                    >
                      Restore Default Photo
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Or Image URL (optional)
                </label>
                <input
                  type="url"
                  value={
                    draft.avatarUrl?.startsWith('data:') || isPresetAvatar(draft.avatarUrl)
                      ? ''
                      : draft.avatarUrl || ''
                  }
                  placeholder="https://example.com/photo.jpg"
                  onChange={(e) => setDraft({ ...draft, avatarUrl: e.target.value, avatarMode: 'photo' })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                />
              </div>

              <div className="space-y-2 pt-1">
                <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.grayscalePortrait)}
                    onChange={(e) => setDraft({ ...draft, grayscalePortrait: e.target.checked })}
                  />
                  <span>Subtle editorial monochrome filter (color on hover)</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.isBookmarked)}
                    onChange={(e) => setDraft({ ...draft, isBookmarked: e.target.checked })}
                  />
                  <span>Pin Honors Showcase star badge</span>
                </label>
              </div>
            </div>
          )}

          {editingSection === 'forecast' && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Card Label
                </label>
                <input
                  type="text"
                  value={draft.forecastLabel || ''}
                  onChange={(e) => setDraft({ ...draft, forecastLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Custom Headline (leave blank to sync live predicted grade &amp; score)
                </label>
                <input
                  type="text"
                  placeholder="Auto: live ML prediction"
                  value={draft.forecastHeadline || ''}
                  onChange={(e) => setDraft({ ...draft, forecastHeadline: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Click Destination
                </label>
                <select
                  value={draft.forecastLink || '/predict'}
                  onChange={(e) => setDraft({ ...draft, forecastLink: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                >
                  {ROUTE_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {editingSection === 'status' && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Card Label
                </label>
                <input
                  type="text"
                  value={draft.statusLabel || ''}
                  onChange={(e) => setDraft({ ...draft, statusLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Status Source
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'auto', label: 'Auto (Sync ML Grade)' },
                    { id: 'custom', label: 'Custom Status Text' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDraft({ ...draft, statusMode: opt.id })}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border ${
                        draft.statusMode === opt.id
                          ? 'bg-[#111215] text-white border-[#111215] dark:bg-white dark:text-[#111215]'
                          : 'bg-gray-50 dark:bg-[#1A1C24] border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
              {draft.statusMode === 'custom' && (
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                    Custom Status Text
                  </label>
                  <input
                    type="text"
                    value={draft.statusText || ''}
                    onChange={(e) => setDraft({ ...draft, statusText: e.target.value })}
                    placeholder="e.g. AVAILABLE / EXAM PREP"
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                  />
                </div>
              )}
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1.5">
                  Status Dot Color
                </label>
                <div className="flex items-center gap-3">
                  {Object.entries(STATUS_DOT_CLASSES).map(([colorKey, cls]) => (
                    <button
                      key={colorKey}
                      type="button"
                      onClick={() => setDraft({ ...draft, statusColor: colorKey })}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold capitalize ${
                        draft.statusColor === colorKey
                          ? 'border-[#111215] dark:border-white bg-gray-100 dark:bg-white/10'
                          : 'border-gray-200 dark:border-gray-700'
                      }`}
                    >
                      <span className={`w-2.5 h-2.5 rounded-full ${cls}`} />
                      <span>{colorKey}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {editingSection === 'theme' && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Prompt Shown in Light Mode
                </label>
                <input
                  type="text"
                  value={draft.themeLightPrompt || ''}
                  onChange={(e) => setDraft({ ...draft, themeLightPrompt: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Prompt Shown in Dark Mode
                </label>
                <input
                  type="text"
                  value={draft.themeDarkPrompt || ''}
                  onChange={(e) => setDraft({ ...draft, themeDarkPrompt: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                />
              </div>
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gray-100 dark:bg-white/10 text-xs font-bold text-gray-800 dark:text-white"
              >
                {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                <span>Toggle Active Theme Now ({isDarkMode ? 'Dark' : 'Light'})</span>
              </button>
            </div>
          )}

          {editingSection === 'simulations' && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Card Label
                </label>
                <input
                  type="text"
                  value={draft.simLabel || ''}
                  onChange={(e) => setDraft({ ...draft, simLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Custom Headline (leave blank for automatic run count)
                </label>
                <input
                  type="text"
                  placeholder={`Auto: VIEW MY RUNS (${predictions.length})`}
                  value={draft.simHeadline || ''}
                  onChange={(e) => setDraft({ ...draft, simHeadline: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Click Destination
                </label>
                <select
                  value={draft.simLink || '/history'}
                  onChange={(e) => setDraft({ ...draft, simLink: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                >
                  {ROUTE_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {editingSection === 'analytics' && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Card Label
                </label>
                <input
                  type="text"
                  value={draft.analyticsLabel || ''}
                  onChange={(e) => setDraft({ ...draft, analyticsLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  value={draft.analyticsHeadline || ''}
                  onChange={(e) => setDraft({ ...draft, analyticsHeadline: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Click Destination
                </label>
                <select
                  value={draft.analyticsLink || '/analytics'}
                  onChange={(e) => setDraft({ ...draft, analyticsLink: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                >
                  {ROUTE_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {editingSection === 'courses' && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Card Label
                </label>
                <input
                  type="text"
                  value={draft.coursesLabel || ''}
                  onChange={(e) => setDraft({ ...draft, coursesLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  value={draft.coursesHeadline || ''}
                  onChange={(e) => setDraft({ ...draft, coursesHeadline: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                />
              </div>
              <div className="p-3 rounded-xl bg-gray-50 dark:bg-white/[0.04] flex items-center justify-between text-xs">
                <span className="text-gray-600 dark:text-gray-300">
                  Showing {featuredCourses.length} of {courses.length} enrolled courses.
                </span>
                <Link
                  to="/courses"
                  className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Manage Courses →
                </Link>
              </div>
            </div>
          )}

          {editingSection === 'standing' && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Card Label
                </label>
                <input
                  type="text"
                  value={draft.standingLabel || ''}
                  onChange={(e) => setDraft({ ...draft, standingLabel: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                    Goal Exam Score (%)
                  </label>
                  <input
                    type="number"
                    min="40"
                    max="100"
                    value={draft.targetScore ?? 90}
                    onChange={(e) => setDraft({ ...draft, targetScore: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                    Daily Study Target (hrs)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="1"
                    max="16"
                    value={draft.targetStudyHours ?? 7}
                    onChange={(e) => setDraft({ ...draft, targetStudyHours: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                  Personal Focus Note (leave blank to show live ML advice)
                </label>
                <textarea
                  rows={2}
                  value={draft.standingNote || ''}
                  onChange={(e) => setDraft({ ...draft, standingNote: e.target.value })}
                  placeholder="Optional custom goal or study reminder..."
                  className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                />
              </div>
            </div>
          )}

          {editingSection === 'stack' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                    Card Label
                  </label>
                  <input
                    type="text"
                    value={draft.stackLabel || ''}
                    onChange={(e) => setDraft({ ...draft, stackLabel: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300 mb-1">
                    Headline
                  </label>
                  <input
                    type="text"
                    value={draft.stackHeadline || ''}
                    onChange={(e) => setDraft({ ...draft, stackHeadline: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-mono font-bold uppercase text-gray-600 dark:text-gray-300">
                    Tool Badges (up to 4 shown)
                  </label>
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, stackTools: DEFAULT_STACK_TOOLS })}
                    className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    Restore Defaults
                  </button>
                </div>

                <div className="space-y-2">
                  {(draft.stackTools || []).map((tool, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        maxLength={3}
                        value={tool.short}
                        onChange={(e) => {
                          const updated = [...draft.stackTools];
                          updated[idx] = { ...updated[idx], short: e.target.value };
                          setDraft({ ...draft, stackTools: updated });
                        }}
                        placeholder="Py"
                        className="w-16 px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 font-mono text-xs font-bold text-center text-gray-900 dark:text-white"
                      />
                      <input
                        type="text"
                        value={tool.name}
                        onChange={(e) => {
                          const updated = [...draft.stackTools];
                          updated[idx] = { ...updated[idx], name: e.target.value };
                          setDraft({ ...draft, stackTools: updated });
                        }}
                        placeholder="Tool Name"
                        className="flex-1 px-3 py-1.5 rounded-lg bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-xs text-gray-900 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            stackTools: draft.stackTools.filter((_, j) => j !== idx),
                          })
                        }
                        className="p-1.5 rounded-lg text-gray-400 hover:text-red-500"
                        aria-label="Remove tool"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {(draft.stackTools || []).length < 4 && (
                  <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-100 dark:border-white/10">
                    <input
                      type="text"
                      maxLength={3}
                      value={newTool.short}
                      onChange={(e) => setNewTool({ ...newTool, short: e.target.value })}
                      placeholder="SQL"
                      className="w-16 px-2.5 py-1.5 rounded-lg bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 font-mono text-xs text-center text-gray-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={newTool.name}
                      onChange={(e) => setNewTool({ ...newTool, name: e.target.value })}
                      placeholder="Add tool (e.g. PostgreSQL)"
                      className="flex-1 px-3 py-1.5 rounded-lg bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-xs text-gray-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!newTool.name.trim()) return;
                        const short = (newTool.short.trim() || newTool.name.trim().slice(0, 2)).slice(0, 3);
                        setDraft({
                          ...draft,
                          stackTools: [...(draft.stackTools || []), { name: newTool.name.trim(), short }],
                        });
                        setNewTool({ name: '', short: '' });
                      }}
                      className="px-3 py-1.5 rounded-lg bg-[#111215] dark:bg-white text-white dark:text-[#111215] text-xs font-bold"
                    >
                      Add
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="pt-3 border-t border-gray-100 dark:border-white/10 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingSection(null)}
              className="px-4 py-2 rounded-xl border border-gray-200 dark:border-white/10 text-xs font-semibold text-gray-600 dark:text-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#111215] dark:bg-white text-white dark:text-[#111215] text-xs font-bold hover:opacity-90 transition"
            >
              Save Section
            </button>
          </div>
        </form>
      </Modal>

      {/* CHANGE PASSWORD & DANGER ZONE IN 2-COL BENTO GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white dark:bg-[#14151E] border border-gray-200 dark:border-white/[0.08] rounded-[28px] p-6 sm:p-7 shadow-sm space-y-5">
          <div className="pb-3 border-b border-gray-100 dark:border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-gray-500" />
              <h2 className="text-base font-bold text-[#111215] dark:text-white">
                Account Security &amp; Password
              </h2>
            </div>
            {passSaved && (
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                <Check className="w-4 h-4" /> Password Changed!
              </span>
            )}
          </div>

          {passError && (
            <div className="p-3 rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-300 text-xs font-semibold">
              {passError}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10.5px] font-mono font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                  Current Password
                </label>
                <input
                  type="password"
                  value={passwords.current}
                  onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-mono font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                  New Password
                </label>
                <input
                  type="password"
                  value={passwords.newPass}
                  onChange={(e) => setPasswords({ ...passwords, newPass: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-mono font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={passwords.confirm}
                  onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white"
                  required
                />
              </div>
            </div>

            <div className="pt-1 flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-white/20 font-bold text-xs transition"
              >
                Update Password
              </button>
            </div>
          </form>
        </div>

        {/* DANGER ZONE & SESSION (5 cols) */}
        <div className="lg:col-span-5 bg-red-50/40 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-[28px] p-6 sm:p-7 flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-bold text-xs font-mono uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" />
                <span>Session &amp; Data Controls</span>
              </div>
              {historyCleared && (
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Check className="w-4 h-4" /> Cleared!
                </span>
              )}
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
              Manage archived predictions ({predictions.length}), reset custom Bento card labels, or sign out of Smart-Perf.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleResetBento}
              className="w-full justify-center px-4 py-2 rounded-xl border border-gray-300 dark:border-white/15 text-gray-700 dark:text-gray-200 hover:bg-white/70 dark:hover:bg-white/5 font-bold text-xs flex items-center gap-2 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Bento Cards to Default</span>
            </button>

            <button
              type="button"
              onClick={handleClearHistory}
              className="w-full justify-center px-4 py-2 rounded-xl border border-red-300 dark:border-red-800/60 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/40 font-bold text-xs flex items-center gap-2 transition"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear Prediction History</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full justify-center px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center gap-2 transition"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out{session?.isDemo ? ' (Demo)' : ''}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
