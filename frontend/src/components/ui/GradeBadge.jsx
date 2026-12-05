import React from 'react';

/**
 * GradeBadge Component
 * Supports university 7-grade scale:
 * O (#8B5CF6 - Outstanding, 90-100)
 * E (#10B981 - Excellent, 80-89)
 * A (#3B82F6 - Very Good, 70-79)
 * B (#06B6D4 - Good, 60-69)
 * C (#F59E0B - Fair/Average, 50-59)
 * D (#F97316 - Pass/Below Average, 35-49)
 * F (#EF4444 - Fail/At Risk, <35 or severe-risk override)
 */
export default function GradeBadge({ grade = 'C', size = 'md', className = '' }) {
  const g = (grade || 'C').toUpperCase();

  const gradeConfigs = {
    O: {
      bg: 'bg-purple-100 dark:bg-purple-950/50',
      text: 'text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-700',
      color: '#8B5CF6',
      desc: 'Outstanding Honors'
    },
    E: {
      bg: 'bg-emerald-100 dark:bg-emerald-950/50',
      text: 'text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
      color: '#10B981',
      desc: 'Excellent Performance'
    },
    A: {
      bg: 'bg-blue-100 dark:bg-blue-950/50',
      text: 'text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700',
      color: '#3B82F6',
      desc: 'Very Good'
    },
    B: {
      bg: 'bg-cyan-100 dark:bg-cyan-950/50',
      text: 'text-cyan-700 dark:text-cyan-300 border-cyan-300 dark:border-cyan-700',
      color: '#06B6D4',
      desc: 'Good Performance'
    },
    C: {
      bg: 'bg-amber-100 dark:bg-amber-950/50',
      text: 'text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-700',
      color: '#F59E0B',
      desc: 'Average / Competent'
    },
    D: {
      bg: 'bg-orange-100 dark:bg-orange-950/50',
      text: 'text-orange-700 dark:text-orange-300 border-orange-300 dark:border-orange-700',
      color: '#F97316',
      desc: 'Passing Needs Work'
    },
    F: {
      bg: 'bg-red-100 dark:bg-red-950/50',
      text: 'text-red-700 dark:text-red-300 border-red-300 dark:border-red-700',
      color: '#EF4444',
      desc: 'Academic Alert'
    }
  };

  const current = gradeConfigs[g] || gradeConfigs.C;

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs font-bold rounded-lg border',
    md: 'px-3 py-1 text-sm font-bold rounded-xl border',
    lg: 'px-5 py-2 text-xl font-extrabold rounded-2xl border-2 tracking-wide shadow-sm',
    xl: 'px-8 py-3 text-3xl font-black rounded-2xl border-2 tracking-wider shadow-md'
  };

  return (
    <span
      className={`inline-flex items-center justify-center font-mono transition-all ${current.bg} ${current.text} ${sizeClasses[size] || sizeClasses.md} ${className}`}
      title={`${current.desc} (Grade ${g})`}
    >
      Grade {g}
    </span>
  );
}
