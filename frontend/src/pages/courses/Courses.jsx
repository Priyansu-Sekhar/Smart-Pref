import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { predictPerformance, localModelInference } from '../../services/api';
import GradeBadge from '../../components/ui/GradeBadge';
import Modal from '../../components/ui/Modal';
import {
  BookOpen,
  Plus,
  Calendar,
  Sparkles,
  Pencil,
  Trash2,
  ArrowUpRight,
  Clock,
  Activity
} from 'lucide-react';

const ICON_OPTIONS = ['🤖', '⚡', '📊', '💻', '🏛️', '📐', '🧪', '📚'];

const emptyForm = (user) => ({
  title: '',
  code: '',
  credits: 3,
  examDate: '',
  symbol: '📚',
  inputs: {
    study_hours: 6.0,
    sleep_hours: 7.5,
    attendance_rate: 85,
    stress_level: 4,
    parent_education: 2,
    extracurricular: 1,
    age: user?.age || 20,
  },
});

export default function Courses() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [courses, setCourses] = useState(() => storage.getCourses(user?.email));
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() => emptyForm(user));
  const [formError, setFormError] = useState('');
  const [livePreview, setLivePreview] = useState(() => localModelInference(emptyForm(user).inputs));
  const [predicting, setPredicting] = useState(false);

  // Reload courses if active signed-in user changes or backend sync completes
  useEffect(() => {
    const syncCourses = () => {
      setCourses(storage.getCourses(user?.email));
    };
    syncCourses();
    window.addEventListener('smartperf:data-synced', syncCourses);
    window.addEventListener('storage', syncCourses);
    return () => {
      window.removeEventListener('smartperf:data-synced', syncCourses);
      window.removeEventListener('storage', syncCourses);
    };
  }, [user?.email]);

  // Live ML preview whenever modal inputs change
  useEffect(() => {
    if (!modalOpen) return undefined;
    let active = true;
    const timer = setTimeout(async () => {
      setPredicting(true);
      const res = await predictPerformance(form.inputs);
      if (active) {
        setLivePreview(res);
        setPredicting(false);
      }
    }, 220);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [form.inputs, modalOpen]);

  const openAddModal = () => {
    const fresh = emptyForm(user);
    setEditingId(null);
    setForm(fresh);
    setFormError('');
    setLivePreview(localModelInference(fresh.inputs));
    setModalOpen(true);
  };

  const openEditModal = (course) => {
    setEditingId(course.id);
    const loaded = {
      title: course.title,
      code: course.code || '',
      credits: course.credits || 3,
      examDate: course.examDate || '',
      symbol: course.symbol || '📚',
      inputs: {
        study_hours: course.inputs?.study_hours ?? 6.0,
        sleep_hours: course.inputs?.sleep_hours ?? 7.5,
        attendance_rate: course.inputs?.attendance_rate ?? 85,
        stress_level: course.inputs?.stress_level ?? 4,
        parent_education: course.inputs?.parent_education ?? 2,
        extracurricular: course.inputs?.extracurricular ?? 1,
        age: course.inputs?.age ?? (user?.age || 20),
      },
    };
    setForm(loaded);
    setFormError('');
    setLivePreview(localModelInference(loaded.inputs));
    setModalOpen(true);
  };

  const handleInputChange = (field, val) => {
    setForm((prev) => {
      const nextInputs = { ...prev.inputs, [field]: val };
      const MAX_STUDY_PLUS_SLEEP = 20;
      if (field === 'study_hours' && nextInputs.study_hours + nextInputs.sleep_hours > MAX_STUDY_PLUS_SLEEP) {
        nextInputs.sleep_hours = Math.max(3, Number((MAX_STUDY_PLUS_SLEEP - nextInputs.study_hours).toFixed(1)));
      } else if (field === 'sleep_hours' && nextInputs.study_hours + nextInputs.sleep_hours > MAX_STUDY_PLUS_SLEEP) {
        nextInputs.study_hours = Math.max(0, Number((MAX_STUDY_PLUS_SLEEP - nextInputs.sleep_hours).toFixed(1)));
      }
      return {
        ...prev,
        inputs: nextInputs,
      };
    });
  };

  const handleSaveCourse = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!form.title.trim()) {
      setFormError('Please enter the course name.');
      return;
    }

    setPredicting(true);
    const prediction = await predictPerformance(form.inputs);
    setPredicting(false);

    const payload = {
      title: form.title.trim(),
      code: form.code.trim().toUpperCase() || 'COURSE',
      credits: Math.min(6, Math.max(1, parseInt(form.credits, 10) || 3)),
      examDate: form.examDate || '',
      symbol: form.symbol || '📚',
      inputs: { ...form.inputs },
      predicted_score: prediction.predicted_score,
      predicted_grade: prediction.predicted_grade,
      performance_level: prediction.performance_level,
      advice: prediction.advice,
      source: prediction.source,
    };

    const updated = editingId
      ? storage.updateCourse(editingId, payload, user?.email)
      : storage.addCourse(payload, user?.email);

    setCourses(updated);
    setModalOpen(false);
  };

  const handleDeleteCourse = (course) => {
    if (window.confirm(`Remove "${course.title}" from your courses?`)) {
      setCourses(storage.deleteCourse(course.id, user?.email));
    }
  };

  const summary = useMemo(() => {
    if (!courses.length) return { totalCredits: 0, weightedAvg: null };
    const totalCredits = courses.reduce((sum, c) => sum + (Number(c.credits) || 3), 0);
    const weightedSum = courses.reduce(
      (sum, c) => sum + (Number(c.predicted_score) || 0) * (Number(c.credits) || 3),
      0
    );
    return {
      totalCredits,
      weightedAvg: (weightedSum / totalCredits).toFixed(1),
    };
  }, [courses]);

  const formatExamLabel = (dateStr) => {
    if (!dateStr) return 'No exam date set';
    const d = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(d.getTime())) return dateStr;
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const diffDays = Math.round((d.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24));
    const formatted = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    if (diffDays === 0) return `${formatted} (Today)`;
    if (diffDays > 0) return `${formatted} (In ${diffDays}d)`;
    return `${formatted} (Completed)`;
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-gray-150 dark:border-white/[0.06]">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111215] dark:text-white tracking-tight">
            My Courses & ML Forecasts
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Add your real enrolled subjects, study hours, attendance, and exam dates to forecast each course individually.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {courses.length > 0 && (
            <div className="px-4 py-2 rounded-2xl bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-white/10 text-xs font-semibold">
              <span className="text-gray-400 mr-1.5">Weighted Avg ({summary.totalCredits} cr):</span>
              <span className="font-mono font-extrabold text-[#111215] dark:text-white">
                {summary.weightedAvg}%
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#111215] dark:bg-white text-white dark:text-[#111215] text-xs font-bold shadow-sm hover:opacity-90 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Course</span>
          </button>
        </div>
      </div>

      {/* Empty State or Course Grid */}
      {courses.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#14151E] border border-dashed border-gray-300 dark:border-white/15 p-10 sm:p-14 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-white/[0.06] flex items-center justify-center mx-auto text-gray-700 dark:text-gray-200">
            <BookOpen className="w-7 h-7" />
          </div>
          <div className="max-w-md mx-auto space-y-1.5">
            <h2 className="text-lg font-extrabold text-[#111215] dark:text-white">
              No courses added yet
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              Enter your own subjects along with your weekly study hours, attendance rate, and stress level to generate per-course Random Forest score forecasts.
            </p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#111215] dark:bg-white text-white dark:text-[#111215] text-xs font-bold shadow-sm hover:scale-[1.02] transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Your First Course</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map((course) => (
            <div
              key={course.id}
              className="p-6 rounded-3xl bg-white dark:bg-[#14151E] border border-gray-150 dark:border-white/[0.06] shadow-sm flex flex-col justify-between space-y-4 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-gray-100 dark:bg-white/[0.06] flex items-center justify-center text-lg shrink-0">
                    {course.symbol || '📚'}
                  </div>
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider block">
                      {course.code} · {course.credits} Credits
                    </span>
                    <h2 className="text-sm font-extrabold text-[#111215] dark:text-white leading-snug truncate">
                      {course.title}
                    </h2>
                  </div>
                </div>
                <GradeBadge grade={course.predicted_grade} size="sm" />
              </div>

              {/* Predicted Score Bar */}
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-gray-500 dark:text-gray-400 font-medium">
                    {course.performance_level} Standing
                  </span>
                  <span className="font-mono font-extrabold text-lg text-[#111215] dark:text-white">
                    {course.predicted_score}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#111215] dark:bg-white transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(0, Number(course.predicted_score) || 0))}%` }}
                  />
                </div>
              </div>

              {/* Per-Course Study Inputs */}
              <div className="grid grid-cols-3 gap-2 text-[10px] font-mono bg-gray-50 dark:bg-white/[0.03] p-2.5 rounded-xl border border-gray-100 dark:border-white/5">
                <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                  <Clock className="w-3 h-3 text-gray-400 shrink-0" />
                  <span>{course.inputs?.study_hours}h/d</span>
                </div>
                <div className="flex items-center gap-1 text-gray-600 dark:text-gray-300">
                  <Activity className="w-3 h-3 text-emerald-500 shrink-0" />
                  <span>{course.inputs?.attendance_rate}% att</span>
                </div>
                <div className="text-right text-gray-600 dark:text-gray-300">
                  Stress {course.inputs?.stress_level}/10
                </div>
              </div>

              {/* Exam Date & Actions */}
              <div className="pt-3 border-t border-gray-100 dark:border-white/5 flex items-center justify-between gap-2 text-[11px] text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1.5 truncate">
                  <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  <span className="truncate">{formatExamLabel(course.examDate)}</span>
                </span>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate('/predict', { state: { prefill: course.inputs } })}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-[#111215] dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 transition"
                    title="Open in Full AI Predictor"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditModal(course)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-white/10 transition"
                    title="Edit Course & Habits"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCourse(course)}
                    className="p-1.5 rounded-lg text-gray-500 hover:text-danger-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition"
                    title="Delete Course"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Course Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Course & Habit Inputs' : 'Add Course for ML Forecasting'}
      >
        <form onSubmit={handleSaveCourse} className="space-y-4 text-xs">
          {formError && (
            <div className="p-3 rounded-xl bg-danger-100 dark:bg-red-950/40 text-danger-600 dark:text-red-300 font-semibold">
              {formError}
            </div>
          )}

          {/* Live ML Forecast Banner inside modal */}
          <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-white/10 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-wider font-bold text-gray-400 block">
                {predicting ? 'Predicting...' : 'Live Course Forecast'}
              </span>
              <span className="text-xl font-mono font-black text-[#111215] dark:text-white">
                {livePreview.predicted_score}%
              </span>
              <span className="ml-2 text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                ({livePreview.performance_level})
              </span>
            </div>
            <GradeBadge grade={livePreview.predicted_grade} size="md" />
          </div>

          {/* Course Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1 uppercase tracking-wider text-[10px]">
                Course Name *
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Linear Algebra & Matrices"
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1 uppercase tracking-wider text-[10px]">
                Course Code
              </label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="e.g. MATH-201"
                className="w-full px-3.5 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1 uppercase tracking-wider text-[10px]">
                Credits (1–6)
              </label>
              <input
                type="number"
                min="1"
                max="6"
                value={form.credits}
                onChange={(e) => setForm({ ...form, credits: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1 uppercase tracking-wider text-[10px]">
                Exam Date
              </label>
              <input
                type="date"
                value={form.examDate}
                onChange={(e) => setForm({ ...form, examDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 dark:text-gray-300 mb-1 uppercase tracking-wider text-[10px]">
                Subject Icon
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ICON_OPTIONS.map((ico) => (
                  <button
                    key={ico}
                    type="button"
                    onClick={() => setForm({ ...form, symbol: ico })}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm transition ${
                      form.symbol === ico
                        ? 'bg-[#111215] dark:bg-white ring-2 ring-primary-500'
                        : 'bg-gray-100 dark:bg-white/5 hover:bg-gray-200'
                    }`}
                  >
                    {ico}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Course Habit Sliders */}
          <div className="pt-2 border-t border-gray-100 dark:border-white/10 space-y-3">
            <p className="font-bold uppercase tracking-wider text-[10px] text-gray-400">
              Subject Habit Inputs (Drives ML Score)
            </p>

            <div>
              <div className="flex justify-between mb-1">
                <span className="font-semibold text-gray-700 dark:text-gray-200">Daily Study Hours</span>
                <span className="font-mono font-bold">{form.inputs.study_hours} hrs/day</span>
              </div>
              <input
                type="range"
                min="0"
                max="14"
                step="0.5"
                value={form.inputs.study_hours}
                onChange={(e) => handleInputChange('study_hours', parseFloat(e.target.value))}
                className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg"
              />
            </div>

            <div>
              <div className="flex justify-between mb-1">
                <span className="font-semibold text-gray-700 dark:text-gray-200">Course Attendance</span>
                <span className="font-mono font-bold">{form.inputs.attendance_rate}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={form.inputs.attendance_rate}
                onChange={(e) => handleInputChange('attendance_rate', parseInt(e.target.value, 10))}
                className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-gray-700 dark:text-gray-200">Sleep</span>
                  <span className="font-mono font-bold">{form.inputs.sleep_hours}h</span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="12"
                  step="0.5"
                  value={form.inputs.sleep_hours}
                  onChange={(e) => handleInputChange('sleep_hours', parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg"
                />
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="font-semibold text-gray-700 dark:text-gray-200">Stress</span>
                  <span className="font-mono font-bold">{form.inputs.stress_level}/10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  step="1"
                  value={form.inputs.stress_level}
                  onChange={(e) => handleInputChange('stress_level', parseInt(e.target.value, 10))}
                  className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg"
                />
              </div>
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-full border border-gray-200 dark:border-white/10 font-semibold text-gray-600 dark:text-gray-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={predicting}
              className="px-6 py-2 rounded-full bg-[#111215] dark:bg-white text-white dark:text-[#111215] font-bold flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{editingId ? 'Save Changes' : 'Add Course'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
