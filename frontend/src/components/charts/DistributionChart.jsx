import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { MODEL_ANALYTICS_FALLBACK } from '../../services/api';

const GRADE_META = [
  { grade: 'O', label: 'Grade O', color: '#8B5CF6' },
  { grade: 'E', label: 'Grade E', color: '#EC4899' },
  { grade: 'A', label: 'Grade A', color: '#3B82F6' },
  { grade: 'B', label: 'Grade B', color: '#06B6D4' },
  { grade: 'C', label: 'Grade C', color: '#10B981' },
  { grade: 'D', label: 'Grade D', color: '#F59E0B' },
  { grade: 'F', label: 'Grade F', color: '#EF4444' },
];

/**
 * DistributionChart
 * Coordinates with the trained model's actual 1,000-student predicted grade distribution
 * AND lets the user toggle to their own saved simulations (`predictions`).
 */
export default function DistributionChart({ predictions = [], modelAnalytics = MODEL_ANALYTICS_FALLBACK }) {
  const hasUserRuns = predictions && predictions.length > 0;
  const [sourceMode, setSourceMode] = useState('user');
  const prevHasRuns = useRef(hasUserRuns);
  const [activeGrade, setActiveGrade] = useState(null);

  useEffect(() => {
    if (!prevHasRuns.current && hasUserRuns) {
      setSourceMode('user');
    }
    prevHasRuns.current = hasUserRuns;
  }, [hasUserRuns]);

  const counts = { O: 0, E: 0, A: 0, B: 0, C: 0, D: 0, F: 0 };
  if (sourceMode === 'user' && hasUserRuns) {
    predictions.forEach((p) => {
      const g = (p.predicted_grade || 'C').toUpperCase();
      if (counts[g] !== undefined) counts[g]++;
    });
  } else {
    const modelDist = modelAnalytics?.grade_distribution || MODEL_ANALYTICS_FALLBACK.grade_distribution;
    GRADE_META.forEach((m) => {
      counts[m.grade] = modelDist[m.grade] || 0;
    });
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;

  // Largest-remainder rounding to guarantee slices sum cleanly to 100%
  const rawShares = GRADE_META.map((m) => {
    const exact = (counts[m.grade] / total) * 100;
    return {
      ...m,
      count: counts[m.grade],
      floorVal: Math.floor(exact),
      remainder: exact - Math.floor(exact),
    };
  });

  let remaining = 100 - rawShares.reduce((s, r) => s + r.floorVal, 0);
  const sortedByRem = [...rawShares].sort((a, b) => b.remainder - a.remainder);
  for (let i = 0; i < sortedByRem.length && remaining > 0; i++) {
    sortedByRem[i].floorVal += 1;
    remaining -= 1;
  }

  const slices = rawShares
    .map((s) => ({
      grade: s.grade,
      label: s.label,
      color: s.color,
      count: s.count,
      percent: s.floorVal,
    }))
    .filter((s) => s.count > 0);

  const size = 265;
  const cx = size / 2;
  const cy = size / 2;
  const rInner = 56;
  const minOuterRadius = 78;
  const maxOuterRadius = 114;

  const maxPct = Math.max(...slices.map((s) => s.percent), 1);
  const minPct = Math.min(...slices.map((s) => s.percent));

  const gapRad = slices.length > 1 ? 0.045 : 0;
  const availableArc = 2 * Math.PI - slices.length * gapRad;
  const effectiveWeights = slices.map((s) => Math.max(4, s.percent));
  const totalWeight = effectiveWeights.reduce((acc, v) => acc + v, 0);

  let currentAngle = -Math.PI / 2;
  const wedges = slices.map((slice, idx) => {
    const fraction = effectiveWeights[idx] / totalWeight;
    const sweep = fraction * availableArc;
    const startAng = currentAngle;
    const endAng = currentAngle + sweep;
    currentAngle += sweep + gapRad;

    const isSelected = activeGrade === slice.grade;
    const pctRatio = maxPct === minPct ? 1 : (slice.percent - minPct) / (maxPct - minPct);
    const rOuter = Math.round(minOuterRadius + pctRatio * (maxOuterRadius - minOuterRadius)) + (isSelected ? 4 : 0);

    if (slices.length === 1) {
      return { ...slice, isSingleFull: true, rOuter };
    }

    const midAngle = (startAng + endAng) / 2;
    const shiftX = isSelected ? 4 * Math.cos(midAngle) : 0;
    const shiftY = isSelected ? 4 * Math.sin(midAngle) : 0;

    const largeArcFlag = endAng - startAng > Math.PI ? 1 : 0;
    const x1 = (cx + shiftX + rOuter * Math.cos(startAng)).toFixed(2);
    const y1 = (cy + shiftY + rOuter * Math.sin(startAng)).toFixed(2);
    const x2 = (cx + shiftX + rOuter * Math.cos(endAng)).toFixed(2);
    const y2 = (cy + shiftY + rOuter * Math.sin(endAng)).toFixed(2);
    const x3 = (cx + shiftX + rInner * Math.cos(endAng)).toFixed(2);
    const y3 = (cy + shiftY + rInner * Math.sin(endAng)).toFixed(2);
    const x4 = (cx + shiftX + rInner * Math.cos(startAng)).toFixed(2);
    const y4 = (cy + shiftY + rInner * Math.sin(startAng)).toFixed(2);

    const pathD = `M ${x1} ${y1} A ${rOuter} ${rOuter} 0 ${largeArcFlag} 1 ${x2} ${y2} L ${x3} ${y3} A ${rInner} ${rInner} 0 ${largeArcFlag} 0 ${x4} ${y4} Z`;

    return { ...slice, pathD, rOuter, isSelected };
  });

  const topSlice = [...slices].sort((a, b) => b.count - a.count)[0];
  const activeSlice =
    (activeGrade && slices.find((s) => s.grade === activeGrade)) ||
    topSlice || { grade: '—', label: 'No Data', color: '#9CA3AF', count: 0, percent: 0 };

  return (
    <div className="w-full flex flex-col items-center justify-center select-none">
      {/* Dataset Source Toggle */}
      <div className="w-full flex justify-end mb-2">
        <div className="inline-flex items-center gap-0.5 p-0.5 rounded-lg bg-gray-100 dark:bg-white/5 text-[10px] font-semibold">
          <button
            type="button"
            onClick={() => setSourceMode('user')}
            className={`px-2.5 py-0.5 rounded-md transition ${
              sourceMode === 'user'
                ? 'bg-white dark:bg-[#111215] text-[#111215] dark:text-white shadow-xs'
                : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'
            }`}
          >
            My Grades ({predictions.length})
          </button>
          <button
            type="button"
            onClick={() => setSourceMode('cohort')}
            className={`px-2.5 py-0.5 rounded-md transition ${
              sourceMode === 'cohort'
                ? 'bg-white dark:bg-[#111215] text-[#111215] dark:text-white shadow-xs'
                : 'text-gray-500 hover:text-gray-900 dark:text-gray-400'
            }`}
          >
            Trained Cohort ({modelAnalytics?.model_metrics?.sample_count ?? 1000})
          </button>
        </div>
      </div>

      {sourceMode === 'user' && !hasUserRuns ? (
        <div className="flex flex-col items-center justify-center text-center py-8 px-4 space-y-3">
          <div className="w-36 h-36 rounded-full border-[14px] border-dashed border-gray-200 dark:border-white/10 flex flex-col items-center justify-center">
            <span className="font-mono text-2xl font-black text-gray-400 dark:text-gray-500">0</span>
            <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Saved Grades</span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 max-w-[240px] leading-relaxed">
            No personal grades yet. Add a Course or save a Predictor run to chart your O–F grade split.
          </p>
          <div className="flex items-center gap-2">
            <Link
              to="/courses"
              className="px-3 py-1.5 rounded-xl bg-[#111215] dark:bg-white text-white dark:text-[#111215] text-[11px] font-bold hover:opacity-90 transition"
            >
              Add Course
            </Link>
            <button
              type="button"
              onClick={() => setSourceMode('cohort')}
              className="px-3 py-1.5 rounded-xl border border-gray-200 dark:border-white/10 text-[11px] font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5 transition"
            >
              View Cohort Split
            </button>
          </div>
        </div>
      ) : (
      <>
      <div className="relative flex items-center justify-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible select-none">
          <defs>
            <filter id="cleanDonutShadow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="5" stdDeviation="6" floodOpacity="0.10" />
            </filter>
          </defs>

          <circle cx={cx} cy={cy} r={rInner} fill="#FFFFFF" className="dark:fill-[#14151E]" />

          <g filter="url(#cleanDonutShadow)">
            {wedges.map((w) =>
              w.isSingleFull ? (
                <circle
                  key={w.grade}
                  cx={cx}
                  cy={cy}
                  r={(w.rOuter + rInner) / 2}
                  fill="none"
                  stroke={w.color}
                  strokeWidth={w.rOuter - rInner}
                  onMouseEnter={() => setActiveGrade(w.grade)}
                  onMouseLeave={() => setActiveGrade(null)}
                  className="cursor-pointer"
                />
              ) : (
                <path
                  key={w.grade}
                  d={w.pathD}
                  fill={w.color}
                  onMouseEnter={() => setActiveGrade(w.grade)}
                  onMouseLeave={() => setActiveGrade(null)}
                  className="cursor-pointer transition-all duration-200 hover:opacity-100 opacity-95"
                />
              )
            )}
          </g>
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[11px] font-bold uppercase tracking-wider transition-colors duration-200" style={{ color: activeSlice.color }}>
            {activeSlice.label}
          </span>
          <span className="font-mono text-3xl font-black text-[#111215] dark:text-white tracking-tight my-0.5">
            {activeSlice.percent}%
          </span>
          <span className="text-[10px] text-gray-400 font-medium">
            {activeSlice.count} of {total}
          </span>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 mt-4 pt-3 border-t border-gray-150 dark:border-white/5 text-xs font-semibold">
        {GRADE_META.map((meta) => {
          const item = slices.find((s) => s.grade === meta.grade) || { ...meta, percent: 0, count: 0 };
          const isSelected = activeGrade === item.grade;
          return (
            <button
              key={item.grade}
              type="button"
              disabled={item.count === 0}
              onClick={() => setActiveGrade(activeGrade === item.grade ? null : item.grade)}
              onMouseEnter={() => item.count > 0 && setActiveGrade(item.grade)}
              onMouseLeave={() => setActiveGrade(null)}
              className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg transition-all ${
                item.count === 0
                  ? 'opacity-40 cursor-default'
                  : isSelected
                    ? 'bg-gray-100 dark:bg-white/10 ring-1 ring-gray-300 dark:ring-white/20'
                    : 'hover:bg-gray-50 dark:hover:bg-white/5'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: item.color }} />
              <span className="font-bold text-[#111215] dark:text-gray-200 text-[11px]">{item.label}</span>
              <span className="text-gray-400 font-mono text-[10px]">{item.percent}%</span>
            </button>
          );
        })}
      </div>
      </>
      )}
    </div>
  );
}
