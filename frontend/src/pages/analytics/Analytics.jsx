import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import { fetchModelAnalytics, MODEL_ANALYTICS_FALLBACK, classifyScore } from '../../services/api';
import ScoreTrendChart from '../../components/charts/ScoreTrendChart';
import DistributionChart from '../../components/charts/DistributionChart';
import CorrelationChart from '../../components/charts/CorrelationChart';
import RadarChart from '../../components/charts/RadarChart';
import { AlertTriangle, Sparkles, BookOpen, Info } from 'lucide-react';

export default function Analytics() {
  const { user } = useAuth();
  const [predictions, setPredictions] = useState(() => storage.getPredictions(user?.email));
  const [courses, setCourses] = useState(() => storage.getCourses(user?.email));
  const [modelAnalytics, setModelAnalytics] = useState(MODEL_ANALYTICS_FALLBACK);

  useEffect(() => {
    const syncUserData = () => {
      setPredictions(storage.getPredictions(user?.email));
      setCourses(storage.getCourses(user?.email));
    };
    syncUserData();
    window.addEventListener('smartperf:data-synced', syncUserData);
    window.addEventListener('focus', syncUserData);
    window.addEventListener('storage', syncUserData);
    return () => {
      window.removeEventListener('smartperf:data-synced', syncUserData);
      window.removeEventListener('focus', syncUserData);
      window.removeEventListener('storage', syncUserData);
    };
  }, [user?.email]);

  useEffect(() => {
    let active = true;
    fetchModelAnalytics().then((data) => {
      if (active && data) setModelAnalytics(data);
    });
    return () => {
      active = false;
    };
  }, []);

  // Merge Predictor simulations + Course ML forecasts into real personal analytics records
  const records = useMemo(() => {
    const courseEntries = courses
      .filter((c) => c.predicted_score !== undefined && c.predicted_score !== null && !Number.isNaN(Number(c.predicted_score)))
      .map((c) => {
        const score = Number(c.predicted_score);
        const cls = classifyScore(score);
        return {
          id: c.id,
          timestamp: c.updatedAt || new Date().toISOString(),
          inputs: c.inputs || null,
          predicted_score: score,
          predicted_grade: c.predicted_grade || cls.predicted_grade,
          performance_level: c.performance_level || cls.performance_level,
          recordType: 'course',
          label: c.code && c.code !== 'COURSE' ? `${c.code} · ${c.title}` : c.title,
        };
      });

    const predEntries = predictions.map((p, idx) => ({
      ...p,
      predicted_score: Number(p.predicted_score),
      recordType: 'prediction',
      label: `Prediction #${predictions.length - idx}`,
    }));

    return [...predEntries, ...courseEntries].sort(
      (a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime()
    );
  }, [predictions, courses]);

  const total = records.length;
  const best = total > 0 ? [...records].sort((a, b) => b.predicted_score - a.predicted_score)[0] : null;
  const worst = total > 1 ? [...records].sort((a, b) => a.predicted_score - b.predicted_score)[0] : null;
  const avgScore =
    total > 0 ? Number((records.reduce((s, r) => s + r.predicted_score, 0) / total).toFixed(1)) : null;
  const latestInputs = records[0]?.inputs || null;

  const metrics = modelAnalytics.model_metrics || MODEL_ANALYTICS_FALLBACK.model_metrics;
  const cohort = modelAnalytics.cohort_stats || MODEL_ANALYTICS_FALLBACK.cohort_stats;
  const importances = modelAnalytics.feature_importances || MODEL_ANALYTICS_FALLBACK.feature_importances;

  const studyWeight = importances.Study_Hours_Per_Day ?? 59.44;
  const accuracyPct = Math.round((metrics.r2 ?? 0.931) * 100);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-3 border-b border-gray-200 dark:border-gray-800 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight flex flex-wrap items-center gap-2">
            Academic Analytics & Deep Insights
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 font-bold uppercase">
              5 Visualizations
            </span>
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Track your predicted scores, study habits, and grade readiness powered by Smart-Perf AI ({accuracyPct}% model confidence).
          </p>
        </div>

        <span
          className={`self-start sm:self-auto text-[11px] font-mono font-bold px-3 py-1 rounded-full ${
            modelAnalytics.source === 'fastapi'
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
              : 'bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-300'
          }`}
        >
          {modelAnalytics.source === 'fastapi' ? 'FastAPI Trained Model Live' : 'Verified Model Snapshot'}
        </span>
      </div>

      {total === 0 && (
        <div className="rounded-2xl bg-amber-50/80 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white">
                No personal predictions or courses recorded yet
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-300 mt-0.5 leading-relaxed">
                Your personal charts start blank with zero dummy data. Run a forecast in the Predictor or add an enrolled Course to plot your own trajectory, grade distribution, and 8-axis radar profile.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/predict"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111215] dark:bg-white text-white dark:text-[#111215] text-xs font-bold hover:opacity-90 transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Run Predictor</span>
            </Link>
            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#14151E] text-gray-800 dark:text-gray-200 text-xs font-bold hover:bg-gray-50 dark:hover:bg-white/5 transition"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Add Courses</span>
            </Link>
          </div>
        </div>
      )}

      {/* Summary Insight Cards — Driven directly by Trained Model + User Simulations */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-2">
        {/* BOX 1: TREND ANALYSIS */}
        <div className="relative group">
          <div className="absolute -bottom-1.5 -right-1.5 inset-0 rounded-2xl border-2 border-emerald-600/30 dark:border-emerald-400/20 -z-10" />

          <div className="p-4 pt-5 rounded-2xl bg-[#F6FBF8] dark:bg-[#121A15] border-2 border-emerald-600 dark:border-emerald-500 shadow-sm relative flex flex-col justify-between h-full">
            <div className="absolute -top-2.5 right-6 flex -space-x-1 select-none">
              <span className="w-4 h-4 border-2 border-emerald-600 dark:border-emerald-400 bg-white dark:bg-[#121A15] rounded-[2px]" />
              <span className="w-4 h-4 border-2 border-emerald-600 dark:border-emerald-400 bg-white dark:bg-[#121A15] rounded-[2px]" />
            </div>

            <div className="flex items-center gap-1 mb-2">
              <span className="w-2 h-2 bg-emerald-600 dark:bg-emerald-400 rounded-[1px]" />
              <span className="w-2 h-2 bg-emerald-600 dark:bg-emerald-400 rounded-[1px]" />
              <span className="w-2 h-2 bg-emerald-600 dark:bg-emerald-400 rounded-[1px]" />
            </div>

            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider font-bold text-emerald-800 dark:text-emerald-300">
                Top Score Driver
              </p>
              <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 mt-1 leading-snug">
                Daily study hours account for {Math.round(studyWeight)}% of score differences across {metrics.sample_count} students.
              </p>
            </div>

            <div className="mt-3 flex items-center gap-1.5">
              <span className="w-10 h-[2px] bg-emerald-600 dark:bg-emerald-400" />
              <span className="w-2 h-2 border border-emerald-600 dark:border-emerald-400 rounded-[1px]" />
            </div>
          </div>
        </div>

        {/* BOX 2: STRESS RISK FACTOR */}
        <div className="relative group">
          <div className="p-4 pt-5 rounded-2xl bg-[#FFF6F6] dark:bg-[#1E1315] border-2 border-rose-500 dark:border-rose-400 shadow-[3px_3px_0px_rgba(244,63,94,0.25)] relative flex flex-col justify-between h-full">
            <div className="absolute -top-2 right-6 flex items-center gap-0.5 text-rose-500 dark:text-rose-400 text-[10px] font-bold bg-white dark:bg-[#1E1315] px-1 select-none">
              <span className="transform rotate-180">◀</span>
              <span className="transform rotate-180">◀</span>
              <span className="transform rotate-180">◀</span>
            </div>

            <div className="absolute inset-1.5 border border-rose-200 dark:border-rose-900/40 rounded-xl pointer-events-none" />

            <div>
              <div className="flex items-center gap-1.5 mb-1 text-rose-500 dark:text-rose-400">
                <AlertTriangle className="w-3.5 h-3.5" />
                <p className="text-[11px] font-mono uppercase tracking-wider font-bold">
                  Stress Risk Factor
                </p>
              </div>
              <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 mt-1 leading-snug relative z-10">
                High stress lowers student averages by {cohort.stress_drop} pts ({cohort.low_stress_mean} down to {cohort.high_stress_mean} pts).
              </p>
            </div>

            <div className="mt-3 relative z-10">
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                Model Penalty
              </span>
            </div>
          </div>
        </div>

        {/* BOX 3: PEAK SCORE (USER OR MODEL COHORT) */}
        <div className="relative group">
          <div className="absolute -bottom-1.5 -right-1.5 inset-0 rounded-2xl bg-[#184D34] dark:bg-emerald-600 -z-10" />

          <div className="p-4 pt-5 rounded-2xl bg-[#F2FBF6] dark:bg-[#101A14] border-2 border-[#184D34] dark:border-emerald-500 relative flex flex-col justify-between h-full">
            <div className="absolute -top-2.5 left-6 flex -space-x-1 select-none">
              <span className="w-4 h-4 border-2 border-[#184D34] dark:border-emerald-400 bg-white dark:bg-[#101A14] rounded-[2px]" />
              <span className="w-4 h-4 border-2 border-[#184D34] dark:border-emerald-400 bg-white dark:bg-[#101A14] rounded-[2px]" />
            </div>

            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider font-bold text-gray-500 dark:text-gray-400">
                Your Peak Score
              </p>
              <p className="text-xl sm:text-2xl font-black font-mono text-[#111215] dark:text-white mt-1">
                {best ? `${best.predicted_score} pts` : '— pts'}
              </p>
              <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mt-0.5 truncate">
                {best
                  ? `Grade ${best.predicted_grade} · ${best.label}`
                  : 'No runs or courses yet'}
              </p>
            </div>

            <div className="flex items-center justify-end gap-1 mt-3">
              <span className="w-2 h-2 border border-[#184D34] dark:border-emerald-400 rounded-[1px]" />
              <span className="w-2 h-2 border border-[#184D34] dark:border-emerald-400 rounded-[1px]" />
              <span className="w-2 h-2 border border-[#184D34] dark:border-emerald-400 rounded-[1px]" />
              <span className="w-2 h-2 border border-[#184D34] dark:border-emerald-400 rounded-[1px]" />
            </div>
          </div>
        </div>

        {/* BOX 4: LOWEST RUN OR COHORT MEAN */}
        <div className="relative group">
          <div className="absolute -bottom-1.5 -right-1.5 inset-0 rounded-2xl bg-amber-400/40 dark:bg-amber-500/20 -z-10" />

          <div className="p-4 pt-5 rounded-2xl bg-[#FFFDF5] dark:bg-[#1D1812] border-2 border-amber-500 dark:border-amber-400 relative overflow-hidden flex flex-col justify-between h-full">
            <div className="absolute -top-7 -right-7 w-20 h-20 rounded-full bg-amber-200/50 dark:bg-amber-400/10 pointer-events-none" />

            <div className="flex items-center gap-1.5 mb-2 text-amber-500 dark:text-amber-400 text-xs">
              <span className="w-2 h-2 bg-amber-500 rotate-45 rounded-[1px]" />
              <span className="w-2 h-2 bg-amber-500 rotate-45 rounded-[1px]" />
              <span className="w-2 h-2 bg-amber-500 rotate-45 rounded-[1px]" />
            </div>

            <div className="relative z-10">
              <p className="text-[11px] font-mono uppercase tracking-wider font-bold text-gray-500 dark:text-gray-400">
                {worst ? 'Your Lowest Score' : total === 1 ? 'Personal Average' : 'Personal Records'}
              </p>
              <p className="text-xl sm:text-2xl font-black font-mono text-[#111215] dark:text-white mt-1">
                {worst ? `${worst.predicted_score} pts` : avgScore !== null ? `${avgScore} pts` : '0 saved'}
              </p>
              <p className="text-xs font-bold text-amber-600 dark:text-amber-400 mt-0.5 truncate">
                {worst
                  ? `Grade ${worst.predicted_grade} · ${worst.label}`
                  : total === 1
                    ? `${predictions.length} runs · ${courses.length} courses`
                    : `Cohort benchmark: ${cohort.mean_score} pts`}
              </p>
            </div>

            <div className="mt-3 flex items-center gap-1 relative z-10">
              <span className="w-6 h-[2px] bg-amber-500" />
              <span className="w-1.5 h-1.5 border border-amber-500" />
              <span className="w-12 h-[2px] bg-amber-500" />
            </div>
          </div>
        </div>
      </div>

      {/* Grid: 2 Charts Top */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white dark:bg-[#14151E] border border-gray-150 dark:border-white/[0.06] rounded-3xl px-6 sm:px-8 py-2.5 sm:py-3 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-white/5 mb-0.5">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
                1. Score Trend Trajectory
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Trained model sensitivity curve & personal simulation progression.
              </p>
            </div>
            <span className="text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md">
              {total > 0 ? `${total} tracked` : 'Empty State'}
            </span>
          </div>
          <ScoreTrendChart data={records} modelAnalytics={modelAnalytics} latestInputs={latestInputs} />
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#14151E] border border-gray-150 dark:border-white/[0.06] rounded-3xl p-6 sm:p-8 shadow-sm space-y-4">
          <div className="pb-3 border-b border-gray-100 dark:border-white/5">
            <h2 className="text-base font-bold text-gray-900 dark:text-white">
              2. Letter Grade Proportion
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Your saved simulations & course grades vs trained cohort distribution.
            </p>
          </div>
          <DistributionChart predictions={records} modelAnalytics={modelAnalytics} />
        </div>
      </div>

      {/* Grid: 2 Charts Bottom */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-[#14151E] border border-gray-150 dark:border-white/[0.06] rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="pb-2.5 border-b border-gray-100 dark:border-white/5">
              <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
                3 & 4. Factor Sensitivities (Study & Stress Impact)
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                See which daily habits influence your score most and test parameter changes live.
              </p>
            </div>
            <div className="mt-3">
              <CorrelationChart modelAnalytics={modelAnalytics} latestInputs={latestInputs} />
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#14151E] border border-gray-150 dark:border-white/[0.06] rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2.5 border-b border-gray-100 dark:border-white/5 gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
                5. Spider Factor Radar
              </h2>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                Honors (Top 10%) vs Cohort Mean ({metrics.sample_count}) vs Latest Profile.
              </p>
            </div>
            <span className="self-start sm:self-auto text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-lg shrink-0">
              {total > 0 ? 'Profile Linked' : 'Awaiting Input'}
            </span>
          </div>

          <div className="flex-1 flex items-center justify-center my-auto py-2">
            <RadarChart best={best} predictions={records} modelAnalytics={modelAnalytics} />
          </div>
        </div>
      </div>
    </div>
  );
}
