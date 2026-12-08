import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { predictPerformance, localModelInference } from '../../services/api';
import { storage } from '../../services/storage';
import ScoreGauge from '../../components/ui/ScoreGauge';
import GradeBadge from '../../components/ui/GradeBadge';
import GradeProbBar from '../../components/charts/GradeProbBar';
import {
  Save,
  RotateCcw,
  Printer,
  Lightbulb,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

const DEFAULT_INPUTS = {
  study_hours: 6.0,
  sleep_hours: 7.5,
  attendance_rate: 85.0,
  stress_level: 4,
  parent_education: 2, // Master's
  extracurricular: 1,  // Yes
  age: 20
};

export default function Predict() {
  const { user } = useAuth();
  const location = useLocation();
  const printRef = useRef();

  const [inputs, setInputs] = useState(() => ({
    ...DEFAULT_INPUTS,
    ...(location.state?.prefill || {}),
  }));
  const [ageDraft, setAgeDraft] = useState(() =>
    String(location.state?.prefill?.age ?? DEFAULT_INPUTS.age)
  );
  const [result, setResult] = useState(() =>
    localModelInference({ ...DEFAULT_INPUTS, ...(location.state?.prefill || {}) })
  );
  const [loading, setLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Sync if navigated from Analytics Tester with prefill state
  useEffect(() => {
    if (location.state?.prefill) {
      const merged = { ...DEFAULT_INPUTS, ...location.state.prefill };
      setInputs(merged);
      setAgeDraft(String(merged.age));
      setResult(localModelInference(merged));
    }
  }, [location.state]);

  // Debounced live prediction whenever inputs change
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await predictPerformance(inputs);
        if (active) {
          setResult(res);
          setLoading(false);
        }
      } catch {
        if (active) setLoading(false);
      }
    }, 280);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [inputs]);

  const handleChange = (field, val) => {
    setInputs((prev) => {
      const next = { ...prev, [field]: val };
      const MAX_STUDY_PLUS_SLEEP = 20;
      if (field === 'study_hours' && next.study_hours + next.sleep_hours > MAX_STUDY_PLUS_SLEEP) {
        next.sleep_hours = Math.max(3, Number((MAX_STUDY_PLUS_SLEEP - next.study_hours).toFixed(1)));
      } else if (field === 'sleep_hours' && next.study_hours + next.sleep_hours > MAX_STUDY_PLUS_SLEEP) {
        next.study_hours = Math.max(0, Number((MAX_STUDY_PLUS_SLEEP - next.sleep_hours).toFixed(1)));
      }
      return next;
    });
    setSaveSuccess(false);
  };

  const handleAgeBlur = () => {
    const parsed = parseInt(ageDraft, 10);
    const clamped = Number.isNaN(parsed) ? 20 : Math.min(30, Math.max(15, parsed));
    setAgeDraft(String(clamped));
    handleChange('age', clamped);
  };

  const handleReset = () => {
    setInputs(DEFAULT_INPUTS);
    setAgeDraft(String(DEFAULT_INPUTS.age));
    setSaveSuccess(false);
  };

  const handleSave = () => {
    if (!result) return;
    const newEntry = {
      inputs,
      predicted_score: result.predicted_score,
      predicted_grade: result.predicted_grade,
      grade_probabilities: result.grade_probabilities,
      performance_level: result.performance_level,
      advice: result.advice,
      student_name: user?.name || 'Student'
    };
    storage.savePrediction(newEntry, user?.email);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  const getStressEmoji = (lvl) => {
    if (lvl <= 3) return { emoji: '😊', text: 'Low / Calm' };
    if (lvl <= 6) return { emoji: '😐', text: 'Moderate' };
    return { emoji: '😰', text: 'High' };
  };

  const stressInfo = getStressEmoji(inputs.stress_level);
  const exceedsDayHours = inputs.study_hours + inputs.sleep_hours > 20;
  const routineBufferHours = Math.max(0, Number((24 - inputs.study_hours - inputs.sleep_hours).toFixed(1)));

  const topConfidence =
    result?.grade_probabilities && result?.predicted_grade
      ? result.grade_probabilities[result.predicted_grade] ?? 0
      : 0;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-black/[0.05] dark:border-white/[0.06] no-print">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111215] dark:text-white tracking-tight font-sans">
            Predictive Academic Engine
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
            Calibrate your study habits in real-time to preview scores, letter grades, and advisory guidance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 rounded-full border border-gray-200 dark:border-white/10 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/5 text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="px-5 py-2 rounded-full bg-[#111215] text-white dark:bg-white dark:text-black hover:opacity-90 text-xs font-semibold flex items-center gap-1.5 shadow-sm transition"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Form: 7 Inputs */}
        <div className="lg:col-span-7 bg-white dark:bg-[#12131A] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 no-print">
          <div className="flex items-center justify-between pb-3 border-b border-black/[0.04] dark:border-white/[0.05]">
            <span className="text-xs font-bold uppercase tracking-widest text-gray-400">
              Model Input Variables
            </span>
            <span className="text-[11px] text-gray-400 font-mono">7 Features</span>
          </div>

          {exceedsDayHours && (
            <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-amber-800 dark:text-amber-300 text-xs font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                Study ({inputs.study_hours}h) + Sleep ({inputs.sleep_hours}h) leaves less than 4h/day for classes, meals, and rest.
              </span>
            </div>
          )}

          {/* 1. Study Hours */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <label className="font-semibold text-gray-800 dark:text-gray-200">
                1. Daily Study Hours
              </label>
              <span className="font-mono font-bold text-xs bg-gray-100 dark:bg-white/10 px-2.5 py-1 rounded-full">
                {inputs.study_hours.toFixed(1)} hrs / day
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="14"
              step="0.5"
              value={inputs.study_hours}
              onChange={(e) => handleChange('study_hours', parseFloat(e.target.value))}
              className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-400">
              <span>0 hrs</span>
              <span>Daily study outside class</span>
              <span>14 hrs</span>
            </div>
          </div>

          {/* 2. Sleep Hours */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <label className="font-semibold text-gray-800 dark:text-gray-200">
                2. Nightly Sleep Hours
              </label>
              <span className="font-mono font-bold text-xs bg-gray-100 dark:bg-white/10 px-2.5 py-1 rounded-full">
                {inputs.sleep_hours.toFixed(1)} hrs / night
              </span>
            </div>
            <input
              type="range"
              min="3"
              max="12"
              step="0.5"
              value={inputs.sleep_hours}
              onChange={(e) => handleChange('sleep_hours', parseFloat(e.target.value))}
              className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-400">
              <span>3 hrs</span>
              <span>Restorative sleep (7–9h optimal · {routineBufferHours}h left for classes/meals)</span>
              <span>12 hrs</span>
            </div>
          </div>

          {/* 3. Attendance Rate */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <label className="font-semibold text-gray-800 dark:text-gray-200">
                3. Attendance Rate (%)
              </label>
              <span className="font-mono font-bold text-xs bg-gray-100 dark:bg-white/10 px-2.5 py-1 rounded-full">
                {inputs.attendance_rate.toFixed(0)}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={inputs.attendance_rate}
              onChange={(e) => handleChange('attendance_rate', parseFloat(e.target.value))}
              className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-gray-400">
              <span>0%</span>
              <span>Course lectures & discussions</span>
              <span>100%</span>
            </div>
          </div>

          {/* 4. Stress Level */}
          <div className="space-y-2 p-4 rounded-2xl bg-gray-50 dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.05]">
            <div className="flex justify-between items-center text-xs">
              <label className="font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
                <span>4. Stress Level (1–10)</span>
                <span>{stressInfo.emoji}</span>
              </label>
              <span className="font-mono font-bold text-xs text-gray-600 dark:text-gray-300">
                {inputs.stress_level} / 10 ({stressInfo.text})
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              step="1"
              value={inputs.stress_level}
              onChange={(e) => handleChange('stress_level', parseInt(e.target.value, 10))}
              className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* 5. Parent Education */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">
              5. Parent Highest Education Level
            </label>
            <select
              value={inputs.parent_education}
              onChange={(e) => handleChange('parent_education', parseInt(e.target.value, 10))}
              className="w-full px-4 py-2.5 rounded-2xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white text-xs focus:outline-none"
            >
              <option value="0">High School</option>
              <option value="1">Bachelor's Degree</option>
              <option value="2">Master's Degree</option>
              <option value="3">PhD / Doctorate</option>
            </select>
          </div>

          {/* 6. Extracurricular Toggle & 7. Age */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.05] flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                  6. Extracurriculars
                </p>
                <p className="text-[10px] text-gray-400">Clubs, athletics, arts</p>
              </div>
              <button
                type="button"
                aria-label="Toggle Extracurriculars"
                onClick={() => handleChange('extracurricular', inputs.extracurricular === 1 ? 0 : 1)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                  inputs.extracurricular === 1 ? 'bg-black dark:bg-white' : 'bg-gray-300 dark:bg-gray-700'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full ${
                    inputs.extracurricular === 1 ? 'bg-white dark:bg-black translate-x-4' : 'bg-white translate-x-1'
                  } transition-transform`}
                />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.05]">
              <label className="block text-xs font-semibold text-gray-800 dark:text-gray-200 mb-1">
                7. Age (15–30)
              </label>
              <input
                type="number"
                min="15"
                max="30"
                value={ageDraft}
                onChange={(e) => {
                  const val = e.target.value;
                  setAgeDraft(val);
                  const n = parseInt(val, 10);
                  if (!Number.isNaN(n) && n >= 15 && n <= 30) {
                    handleChange('age', n);
                  }
                }}
                onBlur={handleAgeBlur}
                className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-[#1A1C24] border border-gray-200 dark:border-white/10 text-xs font-mono text-gray-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Right Preview Panel (Sticky) */}
        <div className="lg:col-span-5 lg:sticky lg:top-6 lg:max-h-[calc(100vh-5rem)] lg:overflow-y-auto no-scrollbar space-y-6">
          <div
            ref={printRef}
            className="bg-white dark:bg-[#12131A] border border-black/[0.06] dark:border-white/[0.08] rounded-3xl p-6 sm:p-8 shadow-xl space-y-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-black/[0.04] dark:border-white/[0.05]">
              <span className="font-sans font-extrabold text-base text-[#111215] dark:text-white tracking-tight">
                Forecast Result
              </span>
              {loading ? (
                <span className="text-[10px] text-sky-500 animate-pulse font-mono">
                  Computing...
                </span>
              ) : (
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                    result?.source === 'fastapi'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-300'
                  }`}
                >
                  {result?.source === 'fastapi' ? 'FastAPI RF Model' : 'Local Surrogate'}
                </span>
              )}
            </div>

            {/* Score Gauge */}
            <div className="flex justify-center py-2">
              <ScoreGauge score={result?.predicted_score || 0} size={200} />
            </div>

            {/* Grade Badge & Level */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.05]">
              <div className="flex items-center gap-3">
                <GradeBadge grade={result?.predicted_grade || 'C'} size="lg" />
                <div>
                  <p className="text-xs font-bold text-gray-900 dark:text-white">
                    {result?.performance_level || 'Average'} Standing
                  </p>
                  <p className="text-[10px] text-gray-400 font-mono">
                    {topConfidence.toFixed(1)}% tier confidence
                  </p>
                </div>
              </div>

              <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-300 font-mono">
                {Number(result?.predicted_score || 0).toFixed(1)}%
              </span>
            </div>

            {/* Probability Breakdown Bar Chart */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                Grade Probability Distribution
              </span>
              <GradeProbBar probabilities={result?.grade_probabilities} />
            </div>

            {/* Advice Card */}
            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-white/[0.02] border border-black/[0.04] dark:border-white/[0.06] text-xs text-gray-600 dark:text-gray-300 flex items-start gap-3">
              <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-bold text-gray-900 dark:text-white">
                  Guidance
                </p>
                <p className="leading-relaxed text-[11px]">
                  {result?.advice || 'Maintain consistent daily revision and attendance.'}
                </p>
              </div>
            </div>

            {/* Save Button */}
            <div className="pt-2 no-print">
              <button
                type="button"
                onClick={handleSave}
                className="w-full py-3 rounded-full bg-[#111215] hover:bg-black dark:bg-white dark:text-black text-white font-semibold text-xs transition flex items-center justify-center gap-2 shadow-sm"
              >
                {saveSuccess ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>Saved to History Log!</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>Save This Prediction</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
