import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { MODEL_ANALYTICS_FALLBACK } from '../../services/api';

function normalizeStudentToVectors(pred) {
  if (!pred) return null;
  const inp = pred.inputs || {};
  const studyPct = Math.round(Math.min(100, Math.max(10, ((inp.study_hours ?? 5) / 10) * 100)));
  const scorePct = Math.round(Math.min(100, Math.max(10, Number(pred.predicted_score) || 70)));
  const attendPct = Math.round(Math.min(100, Math.max(10, inp.attendance_rate ?? 80)));
  const sleepPct = Math.round(Math.min(100, Math.max(10, ((inp.sleep_hours ?? 7) / 9) * 100)));
  const calmPct = Math.round(Math.min(100, Math.max(10, ((11 - (inp.stress_level ?? 5)) / 10) * 100)));
  const supportPct = Math.round(Math.min(100, Math.max(25, (((inp.parent_education ?? 1) + 1) / 4) * 100)));
  const extraPct = inp.extracurricular === 1 ? 85 : 30;
  const consistencyPct = Math.round((studyPct + attendPct) / 2);
  return [studyPct, scorePct, attendPct, sleepPct, consistencyPct, calmPct, supportPct, extraPct];
}

/**
 * RadarChart (Spider Factor Radar)
 * Coordinated with the trained Random Forest cohort profiles (`honors`, `cohort_mean`)
 * and overlays the student's real saved predictions (`predictions`) when available.
 */
export default function RadarChart({ best, predictions = [], modelAnalytics = MODEL_ANALYTICS_FALLBACK }) {
  const [activeDataset, setActiveDataset] = useState(null);
  const [hoveredAxis, setHoveredAxis] = useState(null);
  const [showBaselinesOnly, setShowBaselinesOnly] = useState(false);

  const vbWidth = 460;
  const vbHeight = 410;
  const cx = vbWidth / 2;
  const cy = 205;
  const maxRadius = 108;
  const labelRadius = 144;

  const axes = [
    { key: 'study', label: 'Daily Study Hours' },
    { key: 'exam', label: 'Predicted Score' },
    { key: 'attend', label: 'Attendance Rate' },
    { key: 'sleep', label: 'Sleep Quality' },
    { key: 'consistency', label: 'Study Consistency' },
    { key: 'stress', label: 'Stress Resilience' },
    { key: 'support', label: 'Parent Support' },
    { key: 'extra', label: 'Extracurriculars' },
  ];

  const totalAxes = axes.length;
  const gridLevels = [
    { percent: 20, label: '20%' },
    { percent: 40, label: '40%' },
    { percent: 60, label: '60%' },
    { percent: 80, label: '80%' },
    { percent: 100, label: '100%' },
  ];

  const getRadiusForVal = (valPercent) =>
    (Math.min(100, Math.max(0, valPercent)) / 100) * maxRadius;

  const getPoint = (valPercent, axisIndex) => {
    const angle = (2 * Math.PI * axisIndex) / totalAxes - Math.PI / 2;
    const r = getRadiusForVal(valPercent);
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const generateSmoothPath = (values) => {
    const points = values.map((val, i) => getPoint(val, i));
    const n = points.length;
    let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)} `;
    const tension = 0.22;

    for (let i = 0; i < n; i++) {
      const p0 = points[(i - 1 + n) % n];
      const p1 = points[i];
      const p2 = points[(i + 1) % n];
      const p3 = points[(i + 2) % n];

      const cp1x = p1.x + (p2.x - p0.x) * tension;
      const cp1y = p1.y + (p2.y - p0.y) * tension;
      const cp2x = p2.x - (p3.x - p1.x) * tension;
      const cp2y = p2.y - (p3.y - p1.y) * tension;

      d += `C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} `;
    }
    return `${d}Z`;
  };

  const radarProfiles = modelAnalytics?.radar_profiles || MODEL_ANALYTICS_FALLBACK.radar_profiles;
  const latestRun =
    predictions.length > 0
      ? [...predictions].sort(
          (a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime()
        )[0]
      : best || null;
  const userVectors = normalizeStudentToVectors(latestRun);

  const datasets = [
    {
      id: 'honors',
      name: 'Honors (Top 10% Model)',
      shortName: 'Honors',
      strokeColor: '#EAB308',
      fillColor: '#FACC15',
      dotColor: '#CA8A04',
      values: radarProfiles.honors,
    },
    ...(userVectors
      ? [
          {
            id: 'student',
            name: latestRun?.label ? `Yours (${latestRun.label})` : 'Your Latest Profile',
            shortName: 'Yours',
            strokeColor: '#DC2626',
            fillColor: '#EF4444',
            dotColor: '#B91C1C',
            values: userVectors,
          },
        ]
      : []),
    {
      id: 'cohort',
      name: `Cohort Mean (${modelAnalytics?.model_metrics?.sample_count ?? 1000})`,
      shortName: 'Cohort',
      strokeColor: '#0D9488',
      fillColor: '#06B6D4',
      dotColor: '#0F766E',
      values: radarProfiles.cohort_mean,
    },
  ];

  if (!userVectors && !showBaselinesOnly) {
    return (
      <div className="w-full flex flex-col items-center justify-center text-center py-8 px-4 space-y-3 select-none">
        <div className="w-32 h-32 rounded-full border border-dashed border-gray-300 dark:border-white/15 flex flex-col items-center justify-center bg-gray-50/70 dark:bg-white/[0.02]">
          <span className="font-mono text-xl font-black text-gray-400 dark:text-gray-500">8 Axes</span>
          <span className="text-[10px] text-gray-400 font-semibold">No Profile Yet</span>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 max-w-[260px] leading-relaxed">
          Complete one prediction or add an enrolled course to compare your 8 study & wellness factors against Honors and Cohort baselines.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Link
            to="/predict"
            className="px-3 py-1.5 rounded-xl bg-[#111215] dark:bg-white text-white dark:text-[#111215] text-[11px] font-bold hover:opacity-90 transition"
          >
            Run Predictor
          </Link>
          <button
            type="button"
            onClick={() => setShowBaselinesOnly(true)}
            className="px-3 py-1.5 rounded-xl border border-gray-200 dark:border-white/10 text-[11px] font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition"
          >
            Preview Dataset Baselines
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col items-center justify-center select-none">
      {!userVectors && showBaselinesOnly && (
        <div className="w-full flex items-center justify-between px-2 pb-1 text-[10px] text-gray-500 dark:text-gray-400">
          <span>Previewing trained dataset baselines</span>
          <button
            type="button"
            onClick={() => setShowBaselinesOnly(false)}
            className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            Hide Preview
          </button>
        </div>
      )}
      <div className="relative w-full flex items-center justify-center">
        <svg viewBox={`0 0 ${vbWidth} ${vbHeight}`} className="w-full h-auto max-w-[420px] overflow-visible select-none">
          <defs>
            <filter id="spiderCurveGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.08" />
            </filter>
          </defs>

          <circle cx={cx} cy={cy} r={maxRadius + 4} fill="#F8F9FA" className="dark:fill-white/[0.02]" />

          <g>
            {gridLevels.map((lvl) => (
              <circle
                key={lvl.percent}
                cx={cx}
                cy={cy}
                r={getRadiusForVal(lvl.percent)}
                fill="none"
                stroke="currentColor"
                strokeWidth="0.8"
                className="text-gray-200 dark:text-gray-800"
              />
            ))}
          </g>

          <g>
            {axes.map((_, i) => {
              const angle = (2 * Math.PI * i) / totalAxes - Math.PI / 2;
              const x2 = cx + (maxRadius + 2) * Math.cos(angle);
              const y2 = cy + (maxRadius + 2) * Math.sin(angle);
              const isHovered = hoveredAxis === i;
              return (
                <line
                  key={i}
                  x1={cx}
                  y1={cy}
                  x2={x2}
                  y2={y2}
                  stroke={isHovered ? '#10B981' : 'currentColor'}
                  strokeWidth={isHovered ? '1.5' : '0.9'}
                  className={isHovered ? '' : 'text-gray-200 dark:text-gray-800'}
                />
              );
            })}
          </g>

          <g className="select-none">
            {gridLevels.map((lvl) => (
              <text
                key={lvl.percent}
                x={cx + 3}
                y={cy - getRadiusForVal(lvl.percent) + 3}
                textAnchor="start"
                dominantBaseline="middle"
                className="text-[9px] font-mono fill-gray-400 dark:fill-gray-500 font-medium"
              >
                {lvl.label}
              </text>
            ))}
          </g>

          <g filter="url(#spiderCurveGlow)">
            {datasets.map((ds) => {
              const isDimmed = activeDataset && activeDataset !== ds.id;
              const isSpotlight = activeDataset === ds.id;
              return (
                <path
                  key={ds.id}
                  d={generateSmoothPath(ds.values)}
                  fill={ds.fillColor}
                  fillOpacity={isDimmed ? 0.08 : isSpotlight ? 0.48 : 0.30}
                  stroke={ds.strokeColor}
                  strokeWidth={isSpotlight ? 2.6 : 1.8}
                  strokeLinejoin="round"
                  className="transition-all duration-300 ease-out cursor-pointer"
                  onClick={() => setActiveDataset(activeDataset === ds.id ? null : ds.id)}
                />
              );
            })}
          </g>

          <g>
            {datasets.map((ds) => {
              if (activeDataset && activeDataset !== ds.id) return null;
              return ds.values.map((val, i) => {
                const pt = getPoint(val, i);
                const isHovered = hoveredAxis === i;
                return (
                  <circle
                    key={`${ds.id}-${i}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? 4.5 : 3.2}
                    fill={ds.dotColor}
                    stroke="#FFFFFF"
                    strokeWidth={1.2}
                    className="transition-all duration-200 cursor-pointer"
                    onMouseEnter={() => setHoveredAxis(i)}
                    onMouseLeave={() => setHoveredAxis(null)}
                  />
                );
              });
            })}
          </g>

          <g className="select-none">
            {axes.map((axis, i) => {
              const angle = (2 * Math.PI * i) / totalAxes - Math.PI / 2;
              const lx = cx + labelRadius * Math.cos(angle);
              const ly = cy + labelRadius * Math.sin(angle);
              const isHovered = hoveredAxis === i;
              let textAnchor = 'middle';
              const cosA = Math.cos(angle);
              if (cosA > 0.3) textAnchor = 'start';
              else if (cosA < -0.3) textAnchor = 'end';

              return (
                <g
                  key={axis.key}
                  className="cursor-pointer transition-all duration-200"
                  onMouseEnter={() => setHoveredAxis(i)}
                  onMouseLeave={() => setHoveredAxis(null)}
                >
                  <text
                    x={lx}
                    y={ly}
                    textAnchor={textAnchor}
                    dominantBaseline="central"
                    className={`text-[10.5px] font-sans transition-colors duration-200 ${
                      isHovered ? 'font-bold fill-[#111215] dark:fill-white' : 'font-medium fill-gray-600 dark:fill-gray-300'
                    }`}
                  >
                    {axis.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {hoveredAxis !== null && (
          <div className="absolute bottom-2 inset-x-4 mx-auto max-w-xs bg-white/95 dark:bg-[#1A1C28]/95 backdrop-blur-md border border-gray-200 dark:border-white/10 rounded-xl px-3 py-2 shadow-lg text-center pointer-events-none transition-all z-20">
            <span className="text-[11px] font-bold text-gray-900 dark:text-white mr-2">
              {axes[hoveredAxis].label}:
            </span>
            <span className="inline-flex items-center gap-2 text-[10px] font-mono">
              {datasets.map((ds, i) => (
                <React.Fragment key={ds.id}>
                  {i > 0 && <span className="text-gray-300 dark:text-gray-600">·</span>}
                  <span className="font-bold" style={{ color: ds.strokeColor }}>
                    {ds.shortName} {ds.values[hoveredAxis]}%
                  </span>
                </React.Fragment>
              ))}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5 mt-3 pt-3 border-t border-gray-150 dark:border-white/5 text-xs font-semibold w-full">
        {datasets.map((ds) => {
          const isActive = activeDataset === ds.id;
          return (
            <button
              key={ds.id}
              type="button"
              onClick={() => setActiveDataset(isActive ? null : ds.id)}
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-all ${
                isActive
                  ? 'bg-gray-100 dark:bg-white/10 ring-1 ring-gray-300 dark:ring-white/20'
                  : 'hover:bg-gray-50 dark:hover:bg-white/5 opacity-80 hover:opacity-100'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: ds.strokeColor }} />
              <span className="font-bold text-[#111215] dark:text-gray-200 text-[11px]">{ds.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
