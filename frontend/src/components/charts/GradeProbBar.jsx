import React from 'react';

/**
 * GradeProbBar
 * Displays horizontal probability bars for all 7 grades: O, E, A, B, C, D, F
 */
export default function GradeProbBar({ probabilities = {} }) {
  const grades = [
    { key: 'O', label: 'Grade O (Outstanding)', color: '#8B5CF6', bg: 'bg-purple-500' },
    { key: 'E', label: 'Grade E (Excellent)', color: '#10B981', bg: 'bg-emerald-500' },
    { key: 'A', label: 'Grade A (Very Good)', color: '#3B82F6', bg: 'bg-blue-500' },
    { key: 'B', label: 'Grade B (Good)', color: '#06B6D4', bg: 'bg-cyan-500' },
    { key: 'C', label: 'Grade C (Average)', color: '#F59E0B', bg: 'bg-amber-500' },
    { key: 'D', label: 'Grade D (Pass)', color: '#F97316', bg: 'bg-orange-500' },
    { key: 'F', label: 'Grade F (Fail)', color: '#FF0011', bg: 'bg-red-500' },
  ];

  return (
    <div className="space-y-2.5">
      {grades.map(({ key, label, bg }) => {
        const value = probabilities[key] || 0;
        return (
          <div key={key} className="space-y-1">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                <span className={`w-2.5 h-2.5 rounded-full ${bg}`} />
                {label}
              </span>
              <span className="font-mono text-gray-900 dark:text-gray-100 font-bold">
                {Number(value).toFixed(1)}%
              </span>
            </div>
            <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <div
                className={`h-full ${bg} rounded-full transition-all duration-700 ease-out`}
                style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
