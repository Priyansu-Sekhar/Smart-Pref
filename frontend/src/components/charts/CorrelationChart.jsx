import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { MODEL_FEATURE_IMPORTANCES, MODEL_ANALYTICS_FALLBACK, predictPerformance, localModelInference } from '../../services/api';
import GradeBadge from '../ui/GradeBadge';
import { Sparkles, ArrowRight, Sliders, RotateCcw, BarChart2 } from 'lucide-react';

export default function CorrelationChart({ modelAnalytics = MODEL_ANALYTICS_FALLBACK, latestInputs = null }) {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState('chart');

  // Merge live trained-model feature importances & Pearson r correlations
  const factors = useMemo(() => {
    const liveWeights = modelAnalytics?.feature_importances || {};
    const liveCorrs = modelAnalytics?.correlations || {};
    return MODEL_FEATURE_IMPORTANCES.map((base) => {
      const weight = liveWeights[base.feature] ?? base.weight;
      const corr = liveCorrs[base.feature];
      return {
        ...base,
        weight: Number(weight),
        percent: Math.round(Number(weight)),
        corr: corr !== undefined ? Number(corr) : null,
      };
    });
  }, [modelAnalytics]);

  const [selectedKey, setSelectedKey] = useState(MODEL_FEATURE_IMPORTANCES[0].key);
  const selectedFactor = factors.find((f) => f.key === selectedKey) || factors[0];

  const defaultProfile = useMemo(
    () => ({
      study_hours: latestInputs?.study_hours ?? 6.5,
      sleep_hours: latestInputs?.sleep_hours ?? 7.5,
      attendance_rate: latestInputs?.attendance_rate ?? 85.0,
      stress_level: latestInputs?.stress_level ?? 4,
      parent_education: latestInputs?.parent_education ?? 2,
      extracurricular: latestInputs?.extracurricular ?? 1,
      age: latestInputs?.age ?? 20,
    }),
    [latestInputs]
  );

  const [hasEditedTester, setHasEditedTester] = useState(false);
  const [simInputs, setSimInputs] = useState(defaultProfile);
  const [simResult, setSimResult] = useState(() => localModelInference(defaultProfile));

  useEffect(() => {
    if (!hasEditedTester) {
      setSimInputs(defaultProfile);
      setSimResult(localModelInference(defaultProfile));
    }
  }, [defaultProfile, hasEditedTester]);

  useEffect(() => {
    if (viewMode !== 'simulator') return undefined;
    let isMounted = true;
    const timer = setTimeout(() => {
      predictPerformance(simInputs).then((res) => {
        if (isMounted) setSimResult(res);
      });
    }, 220);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [simInputs, viewMode]);

  const handleSliderChange = (key, val) => {
    setHasEditedTester(true);
    setSimInputs((prev) => {
      const next = { ...prev, [key]: val };
      const MAX_STUDY_PLUS_SLEEP = 20;
      if (key === 'study_hours' && next.study_hours + next.sleep_hours > MAX_STUDY_PLUS_SLEEP) {
        next.sleep_hours = Math.max(3, Number((MAX_STUDY_PLUS_SLEEP - next.study_hours).toFixed(1)));
      } else if (key === 'sleep_hours' && next.study_hours + next.sleep_hours > MAX_STUDY_PLUS_SLEEP) {
        next.study_hours = Math.max(0, Number((MAX_STUDY_PLUS_SLEEP - next.sleep_hours).toFixed(1)));
      }
      return next;
    });
  };

  const handleApplyToPredictor = () => {
    navigate('/predict', { state: { prefill: simInputs } });
  };

  const maxWeight = Math.max(...factors.map((f) => f.weight), 1);
  const nTrees = modelAnalytics?.model_metrics?.n_estimators ?? 100;

  return (
    <div className="w-full select-none">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-2 mb-2 border-b border-gray-150 dark:border-white/5 gap-2">
        <div>
          <h3 className="text-xs sm:text-sm font-extrabold text-[#111215] dark:text-white tracking-tight">
            Maximize your score with what actually works
          </h3>
          <p className="text-[10px] text-gray-500 dark:text-gray-400">
            Relative impact of each daily habit on your predicted score (<span className="font-mono text-[#F0441C] font-semibold">Live AI Weights</span>).
          </p>
        </div>

        <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-gray-100 dark:bg-white/5 text-[11px] font-semibold self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('chart')}
            className={`flex items-center gap-1 px-2.5 py-0.5 rounded-md transition-all ${
              viewMode === 'chart'
                ? 'bg-white dark:bg-[#111215] text-[#111215] dark:text-white shadow-xs'
                : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
            }`}
          >
            <BarChart2 className="w-3 h-3" />
            <span>Chart</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('simulator')}
            className={`flex items-center gap-1 px-2.5 py-0.5 rounded-md transition-all ${
              viewMode === 'simulator'
                ? 'bg-white dark:bg-[#111215] text-[#111215] dark:text-white shadow-xs'
                : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
            }`}
          >
            <Sliders className="w-3 h-3 text-[#F0441C]" />
            <span>Tester</span>
          </button>
        </div>
      </div>

      {viewMode === 'chart' ? (
        <div className="space-y-1 sm:space-y-1.5">
          {factors.map((item) => {
            const isSelected = selectedFactor.key === item.key;
            const barWidthPercent = (item.weight / maxWeight) * 100;

            return (
              <div
                key={item.key}
                onClick={() => setSelectedKey(item.key)}
                className={`relative group cursor-pointer transition-all duration-150 py-1 sm:py-1.5 px-2.5 rounded-xl ${
                  isSelected
                    ? 'bg-orange-50/80 dark:bg-orange-950/30 ring-1 ring-[#F0441C]/40'
                    : 'hover:bg-gray-50/80 dark:hover:bg-white/[0.03]'
                }`}
              >
                <div className="absolute inset-x-2.5 top-1/2 -translate-y-1/2 border-b border-dotted border-gray-200 dark:border-white/10 pointer-events-none -z-10" />

                <div className="flex items-center gap-2.5 sm:gap-3.5">
                  <div className="w-9 sm:w-11 shrink-0 text-left">
                    <span className="text-xs sm:text-sm font-black text-[#111215] dark:text-white font-sans tracking-tight">
                      {item.percent}%
                    </span>
                  </div>

                  <div className="w-24 sm:w-36 md:w-44 h-4 sm:h-5 shrink-0 relative flex items-center overflow-hidden rounded-[2px]">
                    <div
                      className="h-full rounded-[1px] relative transition-all duration-500 ease-out"
                      style={{
                        width: `${Math.max(12, barWidthPercent)}%`,
                        background:
                          'linear-gradient(90deg, #F0441C 0%, #F0441C 65%, rgba(240, 68, 28, 0.75) 80%, rgba(240, 68, 28, 0.25) 92%, rgba(240, 68, 28, 0) 100%)',
                      }}
                    />
                  </div>

                  <div className="flex-1 text-left min-w-0 pl-1">
                    <p
                      className={`text-[11px] sm:text-xs font-semibold leading-tight transition-colors whitespace-normal break-words ${
                        isSelected ? 'text-[#F0441C] dark:text-[#FF643D]' : 'text-[#111215] dark:text-gray-100'
                      }`}
                    >
                      {item.label}
                      <span
                        className={`text-[9.5px] font-normal ml-1.5 inline-block whitespace-nowrap ${
                          item.direction === 'negative'
                            ? 'text-rose-600 dark:text-rose-400 font-medium'
                            : 'text-gray-400 dark:text-gray-500'
                        }`}
                      >
                        ({item.impact})
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            );
          })}

          <div className="p-2.5 px-3 rounded-xl bg-gray-50/90 dark:bg-white/[0.03] border border-gray-200/80 dark:border-white/5 mt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-[#111215] dark:text-white">{selectedFactor.label}</span>
                <span className="text-[9px] font-mono font-bold text-[#F0441C] bg-orange-100/70 dark:bg-orange-950/50 px-1.5 py-0.5 rounded">
                  {Math.round(selectedFactor.weight)}% Score Influence
                </span>
                <span
                  className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                    selectedFactor.direction === 'negative'
                      ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                      : selectedFactor.direction === 'positive'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                        : 'bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300'
                  }`}
                >
                  {selectedFactor.direction === 'negative'
                    ? 'Lowers Score When High'
                    : selectedFactor.direction === 'positive'
                      ? 'Boosts Score'
                      : 'Baseline Factor'}
                </span>
              </div>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-snug">
                {selectedFactor.insight} · <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{selectedFactor.actionHint}</span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => setViewMode('simulator')}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#111215] dark:bg-white text-white dark:text-[#111215] text-[11px] font-bold hover:scale-[1.02] transition shadow-xs shrink-0 self-start sm:self-auto cursor-pointer"
            >
              <span>Test Parameter</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      ) : (
        <div className="p-4 sm:p-5 rounded-2xl bg-gray-50/70 dark:bg-white/[0.02] border border-gray-200/80 dark:border-white/5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white">
                Live Factor Sensitivity Tester
              </h4>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Drag inputs to calculate live predictions directly from the trained model.
              </p>
            </div>

            {simResult && (
              <div className="flex items-center gap-3 p-2 px-3.5 rounded-xl bg-white dark:bg-[#111215] border border-gray-200 dark:border-white/10 shadow-sm shrink-0">
                <div>
                  <span className="text-[9px] uppercase font-bold text-gray-400 block">Forecast</span>
                  <span className="font-mono text-lg font-black text-[#111215] dark:text-white">
                    {simResult.predicted_score} pts
                  </span>
                </div>
                <GradeBadge grade={simResult.predicted_grade} size="sm" />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {factors.slice(0, 4).map((f) => {
              const currentVal = simInputs[f.key];
              return (
                <div key={f.key} className="p-2.5 rounded-xl bg-white dark:bg-[#14151E] border border-gray-150 dark:border-white/5 space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-gray-800 dark:text-gray-200 text-[11px]">{f.label}</span>
                    <span className="font-mono font-bold text-[#F0441C] text-[11px]">
                      {currentVal} {f.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={f.min}
                    max={f.max}
                    step={f.key === 'study_hours' || f.key === 'sleep_hours' ? 0.5 : 1}
                    value={currentVal}
                    onChange={(e) => handleSliderChange(f.key, parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#F0441C]"
                  />
                  <div className="flex justify-between text-[9px] text-gray-400">
                    <span>{f.min} {f.unit}</span>
                    <span className="font-medium text-emerald-600 dark:text-emerald-400">{f.impact}</span>
                    <span>{f.max} {f.unit}</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between pt-2 border-t border-gray-200/60 dark:border-white/5 gap-2">
            <button
              type="button"
              onClick={() => {
                setHasEditedTester(false);
                setSimInputs(defaultProfile);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={handleApplyToPredictor}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#111215] dark:bg-white text-white dark:text-[#111215] text-xs font-bold hover:scale-[1.02] shadow-sm transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Load in Full Predictor</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between pt-2 mt-2 border-t border-gray-100 dark:border-white/5 text-[8.5px] text-gray-400 font-mono gap-1">
        <span>*BASED ON {modelAnalytics?.model_metrics?.sample_count ?? 1000} STUDENT PROFILES</span>
        <span className="uppercase">SMART-PERF AI ENGINE</span>
      </div>
    </div>
  );
}
