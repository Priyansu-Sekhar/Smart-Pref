import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, GraduationCap, TrendingUp } from 'lucide-react';
import { classifyScore, predictPerformance, localModelInference, MODEL_ANALYTICS_FALLBACK } from '../../services/api';

const STUDY_HOURS_GRID = [1, 2, 4, 6, 8, 10, 12];

/**
 * ScoreTrendChart
 * Coordinates directly with the trained Random Forest model (`modelAnalytics` + live `predictPerformance`)
 * and the student's real saved simulations & course forecasts (`data`).
 */
export default function ScoreTrendChart({
  data = [],
  modelAnalytics = MODEL_ANALYTICS_FALLBACK,
  latestInputs = null,
}) {
  const chronological =
    data && data.length > 0
      ? [...data].sort((a, b) => new Date(a.timestamp || 0) - new Date(b.timestamp || 0))
      : [];

  const hasUserRuns = chronological.length > 0;
  const [chartMode, setChartMode] = useState('runs');
  const prevHasRuns = useRef(hasUserRuns);
  const [personalCurve, setPersonalCurve] = useState(null);

  useEffect(() => {
    if (!prevHasRuns.current && hasUserRuns) {
      setChartMode('runs');
    } else if (prevHasRuns.current && !hasUserRuns && chartMode === 'runs') {
      // keep clean empty state in 'runs' mode
    }
    prevHasRuns.current = hasUserRuns;
  }, [hasUserRuns, chartMode]);

  // Compute a personalized 1h-12h RF sensitivity curve around the user's real inputs when available
  useEffect(() => {
    if (!latestInputs) {
      setPersonalCurve(null);
      return undefined;
    }
    let active = true;
    const syncCurve = STUDY_HOURS_GRID.map((h) => ({
      study_hours: h,
      predicted_score: localModelInference({ ...latestInputs, study_hours: h }).predicted_score,
    }));
    setPersonalCurve(syncCurve);

    Promise.all(
      STUDY_HOURS_GRID.map((h) =>
        predictPerformance({ ...latestInputs, study_hours: h }).then((res) => ({
          study_hours: h,
          predicted_score: Number(Number(res.predicted_score).toFixed(1)),
        }))
      )
    )
      .then((liveCurve) => {
        if (active) setPersonalCurve(liveCurve);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [latestInputs]);

  const metrics = modelAnalytics?.model_metrics || MODEL_ANALYTICS_FALLBACK.model_metrics;
  const cohortMean = modelAnalytics?.cohort_stats?.mean_score ?? 70.9;
  const cohortCurve = modelAnalytics?.study_sensitivity_curve || MODEL_ANALYTICS_FALLBACK.study_sensitivity_curve;
  const curve = personalCurve || cohortCurve;

  const isRunsView = chartMode === 'runs' && hasUserRuns;
  const latestPred = hasUserRuns ? chronological[chronological.length - 1] : null;
  const modelPeakPoint = curve[curve.length - 1];
  const currentScore = isRunsView && latestPred
    ? Number(Number(latestPred.predicted_score).toFixed(1))
    : Number(Number(modelPeakPoint?.predicted_score ?? 86.9).toFixed(1));

  const { predicted_grade: derivedGrade, performance_level: derivedLevel } = classifyScore(currentScore);
  const currentGrade = (isRunsView && latestPred?.predicted_grade) || derivedGrade;
  const currentLevel = (isRunsView && latestPred?.performance_level) || derivedLevel;
  const liftVsBenchmark = Number((currentScore - cohortMean).toFixed(1));

  // SVG Geometry
  const svgWidth = 440;
  const svgHeight = 225;
  const startX = 28;
  const endX = 320;
  const baselineY = 185;

  const scoreToY = (score) => {
    const clamped = Math.max(35, Math.min(100, score));
    return Math.round(185 - ((clamped - 40) / 60) * 150);
  };

  const activeSeries =
    chartMode === 'runs' && hasUserRuns
      ? chronological.map((item, idx) => ({
          x:
            chronological.length === 1
              ? (startX + endX) / 2
              : startX + (idx / (chronological.length - 1)) * (endX - startX),
          y: scoreToY(Number(item.predicted_score) || 0),
          score: Number(Number(item.predicted_score).toFixed(1)),
          label: item.label || `Record ${idx + 1}`,
        }))
      : curve.map((pt, idx) => ({
          x:
            curve.length <= 1
              ? (startX + endX) / 2
              : startX + (idx / (curve.length - 1)) * (endX - startX),
          y: scoreToY(pt.predicted_score),
          score: pt.predicted_score,
          label: `${pt.study_hours}h/day`,
        }));

  const buildSmoothLine = (pts) => {
    if (pts.length === 0) return '';
    if (pts.length === 1) {
      return `M ${startX} ${pts[0].y} L ${pts[0].x} ${pts[0].y}`;
    }
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const midX = ((p1.x + p2.x) / 2).toFixed(1);
      d += ` C ${midX} ${p1.y.toFixed(1)}, ${midX} ${p2.y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  };

  const greenPathD = buildSmoothLine(activeSeries);
  const firstPointX = activeSeries.length > 0 ? activeSeries[0].x : startX;
  const lastPoint = activeSeries[activeSeries.length - 1] || { x: endX, y: scoreToY(cohortMean), score: cohortMean };
  const greenAreaD =
    activeSeries.length > 0
      ? `${greenPathD} L ${lastPoint.x.toFixed(1)} ${baselineY} L ${firstPointX.toFixed(1)} ${baselineY} Z`
      : '';

  const orangeEndY = scoreToY(cohortMean);
  const orangePathD = `M ${startX} ${orangeEndY} L ${endX} ${orangeEndY}`;

  const guidelineLevels = [
    { score: 90, y: scoreToY(90) },
    { score: 75, y: scoreToY(75) },
    { score: 60, y: scoreToY(60) },
    { score: 40, y: scoreToY(40) },
  ];

  return (
    <div className="w-full flex-1 flex flex-col justify-between select-none px-1 sm:px-3">
      {/* Mode Toggle */}
      <div className="flex items-center justify-end pt-1">
        <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-gray-100 dark:bg-white/5 text-[10px] font-semibold">
          <button
            type="button"
            onClick={() => setChartMode('runs')}
            className={`px-2.5 py-0.5 rounded-md transition ${
              chartMode === 'runs'
                ? 'bg-white dark:bg-[#111215] text-[#111215] dark:text-white shadow-xs'
                : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'
            }`}
          >
            My Scores ({chronological.length})
          </button>
          <button
            type="button"
            onClick={() => setChartMode('model')}
            className={`px-2.5 py-0.5 rounded-md transition ${
              chartMode === 'model'
                ? 'bg-white dark:bg-[#111215] text-[#111215] dark:text-white shadow-xs'
                : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'
            }`}
          >
            {personalCurve ? 'My RF Curve (1h–12h)' : 'Cohort RF Curve (1h–12h)'}
          </button>
        </div>
      </div>

      {/* MAIN CONTENT ROW */}
      {chartMode === 'runs' && !hasUserRuns ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center py-10 px-4 space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-gray-100 dark:bg-white/[0.06] flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div className="space-y-1 max-w-sm">
            <p className="text-sm font-bold text-gray-900 dark:text-white">
              No personal score trajectory yet
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              Your trajectory stays blank until you save a prediction or add a course. Each saved item is scored live by the trained Random Forest model.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <Link
              to="/predict"
              className="px-3.5 py-1.5 rounded-xl bg-[#111215] dark:bg-white text-white dark:text-[#111215] text-xs font-bold hover:opacity-90 transition"
            >
              Run Predictor
            </Link>
            <button
              type="button"
              onClick={() => setChartMode('model')}
              className="px-3.5 py-1.5 rounded-xl border border-gray-200 dark:border-white/10 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition"
            >
              Preview Cohort RF Curve
            </button>
          </div>
        </div>
      ) : (
      <div className="flex-1 flex flex-col lg:flex-row items-center justify-between gap-6 lg:gap-8 py-0.5">
        {/* LEFT EDITORIAL COLUMN */}
        <div className="w-full lg:w-[44%] flex flex-col justify-center space-y-2.5 sm:space-y-3 text-left shrink-0">
          <div>
            <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400 tracking-wider uppercase">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>
                {isRunsView
                  ? 'Your Personal Trajectory'
                  : personalCurve
                    ? 'Your Personalized RF Curve'
                    : 'Trained Cohort Baseline'}
              </span>
            </div>
            <h3 className="text-xl sm:text-[23px] font-black text-[#111215] dark:text-white tracking-tight leading-snug mt-0.5 font-sans">
              Smart-Perf AI vs <br />
              cohort benchmark
            </h3>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-start gap-2.5">
              <span className="text-3xl sm:text-[32px] font-black text-[#111215] dark:text-white font-sans tracking-tight leading-none">
                {lastPoint.score}%
              </span>
              <p className="text-xs sm:text-[12.5px] text-gray-600 dark:text-gray-300 leading-snug pt-0.5">
                {isRunsView && latestPred ? (
                  <>
                    latest <strong className="text-emerald-600 dark:text-emerald-400 font-bold">Grade {currentGrade} ({currentLevel})</strong>{latestPred.label ? ` · ${latestPred.label}` : ''}.
                  </>
                ) : personalCurve ? (
                  <>
                    your 12h/day ceiling at <strong className="text-emerald-600 dark:text-emerald-400 font-bold">{latestInputs?.sleep_hours}h sleep · {latestInputs?.attendance_rate}% attend</strong>.
                  </>
                ) : (
                  <>
                    cohort median ceiling at <strong className="text-emerald-600 dark:text-emerald-400 font-bold">12h/day</strong> (up from {curve[0]?.predicted_score}% at 1h/day).
                  </>
                )}
              </p>
            </div>

            <div className="flex items-start gap-2.5">
              <span className="text-3xl sm:text-[32px] font-black text-[#111215] dark:text-white font-sans tracking-tight leading-none">
                {Math.round(metrics.r2 * 100)}%
              </span>
              <p className="text-xs sm:text-[12.5px] text-gray-600 dark:text-gray-300 leading-snug pt-0.5">
                prediction confidence (<strong className="text-[#EA580C] dark:text-[#FB923C] font-bold">±{metrics.mae} pts</strong> average margin) across {metrics.sample_count} students.
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/40 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 w-fit">
            <Sparkles className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>
              {liftVsBenchmark >= 0
                ? `+${liftVsBenchmark} pts above cohort mean (${cohortMean}%)`
                : `${liftVsBenchmark} pts vs cohort mean (${cohortMean}%)`}
            </span>
          </div>
        </div>

        {/* RIGHT CHART AREA */}
        <div className="w-full lg:w-[56%] flex flex-col justify-center items-center relative pl-0 lg:pl-1">
          <div className="w-full relative">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-auto max-h-[235px] overflow-visible select-none"
            >
              <defs>
                <linearGradient id="smartPerfGreenShade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                  <stop offset="50%" stopColor="#10B981" stopOpacity="0.10" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              <g>
                {guidelineLevels.map((gl) => (
                  <g key={`guideline-${gl.score}`}>
                    <line
                      x1={startX}
                      y1={gl.y}
                      x2={endX + 12}
                      y2={gl.y}
                      stroke="currentColor"
                      strokeWidth="1"
                      strokeDasharray="4 4"
                      className="text-gray-200 dark:text-white/10"
                    />
                    <text x={startX - 4} y={gl.y + 3} textAnchor="end" className="text-[8.5px] font-mono fill-gray-400 dark:fill-gray-500 select-none">
                      {gl.score}
                    </text>
                  </g>
                ))}
              </g>

              <path d={greenAreaD} fill="url(#smartPerfGreenShade)" />

              <path
                d={orangePathD}
                fill="none"
                stroke="#EA580C"
                strokeWidth="2.4"
                strokeDasharray="6 4"
                strokeLinecap="round"
              />

              <path
                d={greenPathD}
                fill="none"
                stroke="#15803D"
                strokeWidth="3.2"
                strokeLinecap="round"
                className="dark:stroke-[#4ADE80] transition-all duration-500 ease-out"
              />

              {activeSeries.slice(0, -1).map((pt, i) => (
                <circle
                  key={`pt-${i}`}
                  cx={pt.x}
                  cy={pt.y}
                  r="3.5"
                  fill="#FFFFFF"
                  stroke="#15803D"
                  strokeWidth="2"
                  className="dark:stroke-[#4ADE80]"
                >
                  <title>{`${pt.label}: ${pt.score}%`}</title>
                </circle>
              ))}

              <g>
                <circle cx={endX} cy={orangeEndY} r="3.5" fill="#EA580C" />
                <text x={endX + 12} y={orangeEndY + 3} className="text-xs font-extrabold fill-[#EA580C] font-sans">
                  {cohortMean}% Avg
                </text>
              </g>

              <g>
                <circle cx={lastPoint.x} cy={lastPoint.y} r="5.5" fill="#15803D" className="dark:fill-[#4ADE80]" />
                <text x={lastPoint.x + 12} y={lastPoint.y - 2} className="text-sm font-black fill-[#15803D] dark:fill-[#4ADE80] font-sans">
                  {lastPoint.score}%
                </text>
                <text x={lastPoint.x + 12} y={lastPoint.y + 11} className="text-[10px] font-bold fill-[#15803D] dark:fill-[#4ADE80] font-sans">
                  {chartMode === 'runs' ? `Grade ${currentGrade}` : personalCurve ? 'Your 12h Peak' : '12h RF Peak'}
                </text>
              </g>

              <g>
                <text x={startX} y={baselineY + 22} textAnchor="start" className="text-[11px] font-bold fill-gray-600 dark:fill-gray-400 font-sans">
                  {chartMode === 'runs' ? (chronological.length === 1 ? '' : 'Earliest') : '1h/day'}
                </text>
                <text
                  x={chartMode === 'runs' && chronological.length === 1 ? (startX + endX) / 2 : endX}
                  y={baselineY + 22}
                  textAnchor="middle"
                  className="text-[11px] font-bold fill-gray-600 dark:fill-gray-400 font-sans"
                >
                  {chartMode === 'runs'
                    ? `Latest (${chronological.length} ${chronological.length === 1 ? 'record' : 'records'})`
                    : '12h/day (RF Model)'}
                </text>
              </g>
            </svg>
          </div>
        </div>
      </div>
      )}

      {/* BOTTOM FOOTNOTE */}
      <div className="pt-1.5 mt-0.5 border-t border-gray-100 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between text-[10.5px] text-gray-500 dark:text-gray-400 gap-2">
        <div className="flex items-center gap-1.5">
          <GraduationCap className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          <span>Powered by Smart-Perf AI across {metrics.sample_count} student profiles.</span>
        </div>
        <span className="font-mono text-[9.5px] text-emerald-600 dark:text-emerald-400 font-semibold tracking-wider shrink-0">
          ~{Math.round(metrics.r2 * 100)}% Accuracy · ±{metrics.mae} pts margin
        </span>
      </div>
    </div>
  );
}
