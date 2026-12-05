import React from 'react';

/**
 * ScoreGauge Component
 * Radial pin & spoke percentage gauge matching reference image:
 * - Solid circular hub in the center (#111215 in light mode, elevated in dark mode)
 * - 60 perimeter pins around the circle
 * - Active sector: connected by thin radial spoke lines from center hub to bright green outer dots
 * - Inactive sector: dotted perimeter ring in dark slate / muted tone without spoke lines
 * - Elegant typography to the right: clean large score percentage & subtitle label
 */
export default function ScoreGauge({ score = 0, size = 180, label = 'predicted score' }) {
  const clampedScore = Math.min(100, Math.max(0, Number(score) || 0));
  const roundedPercent = Math.round(clampedScore);

  // Total pins around the 360 circle
  const TOTAL_PINS = 60;
  const activePins = Math.round((clampedScore / 100) * TOTAL_PINS);

  // SVG Geometry
  const circleSize = 180;
  const cx = circleSize / 2;
  const cy = circleSize / 2;
  const rOuter = 74; // Perimeter dot radius
  const rHub = 26;   // Center hub disc radius
  const dotRadius = 2.4;

  // Generate array of 60 pins starting at 12 o'clock (-PI / 2)
  const pins = Array.from({ length: TOTAL_PINS }).map((_, i) => {
    const angle = (2 * Math.PI * i) / TOTAL_PINS - Math.PI / 2;
    const isActive = i < activePins;

    // Hub contact point on circumference of center disc
    const xHub = cx + rHub * Math.cos(angle);
    const yHub = cy + rHub * Math.sin(angle);

    // Perimeter dot point
    const xOuter = cx + rOuter * Math.cos(angle);
    const yOuter = cy + rOuter * Math.sin(angle);

    return {
      index: i,
      isActive,
      xHub,
      yHub,
      xOuter,
      yOuter,
    };
  });

  return (
    <div className="flex items-center justify-center gap-6 sm:gap-8 select-none py-1">
      {/* 1. The Radial Pin & Spoke Circle Matching Reference Image */}
      <div className="relative shrink-0 flex items-center justify-center">
        <svg
          width={circleSize}
          height={circleSize}
          viewBox={`0 0 ${circleSize} ${circleSize}`}
          className="overflow-visible select-none"
        >
          {/* Active Spoke Radial Lines (ONLY in active sector, connecting hub to outer dots) */}
          <g>
            {pins.map((pin) => {
              if (!pin.isActive) return null;
              return (
                <line
                  key={`spoke-${pin.index}`}
                  x1={pin.xHub}
                  y1={pin.yHub}
                  x2={pin.xOuter}
                  y2={pin.yOuter}
                  stroke="currentColor"
                  strokeWidth="1.2"
                  className="text-[#111215] dark:text-white/70 transition-all duration-300"
                />
              );
            })}
          </g>

          {/* Solid Center Hub Disc (Matching reference image) */}
          <circle
            cx={cx}
            cy={cy}
            r={rHub}
            fill="currentColor"
            className="text-[#111215] dark:text-[#181922] shadow-sm transition-colors"
          />
          <circle
            cx={cx}
            cy={cy}
            r={rHub}
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
            className="text-black/10 dark:text-white/10"
          />

          {/* Perimeter Dots (60 dots around circle) */}
          <g>
            {pins.map((pin) => {
              return (
                <circle
                  key={`dot-${pin.index}`}
                  cx={pin.xOuter}
                  cy={pin.yOuter}
                  r={dotRadius}
                  className={`transition-colors duration-300 ${
                    pin.isActive
                      ? 'fill-[#22C55E] dark:fill-[#4ADE80]' // Bright vibrant green for active sector
                      : 'fill-[#111215] dark:fill-white/25'  // Dark slate/muted for inactive sector
                  }`}
                />
              );
            })}
          </g>
        </svg>
      </div>

      {/* 2. Side-By-Side Score Typography (Exact match to reference image) */}
      <div className="flex flex-col justify-center text-left min-w-[90px]">
        <div className="flex items-baseline">
          <span className="text-5xl sm:text-6xl font-light text-[#111215] dark:text-white tracking-tight leading-none font-sans">
            {clampedScore.toFixed(0)}%
          </span>
        </div>
        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 font-normal leading-snug mt-1.5 lowercase">
          {label}
        </p>
        <p className="text-[11px] text-gray-400 dark:text-gray-500 font-mono mt-1">
          {clampedScore.toFixed(1)} / 100 pts
        </p>
      </div>
    </div>
  );
}
