import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Send } from 'lucide-react';

/**
 * Shared editorial cream-and-coral auth stage with line-art vector illustrations.
 */
export default function EditorialAuthLayout({
  children,
  actionTo,
  actionState,
  actionTitle,
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#E7E7E9] dark:bg-[#08090C] p-3 sm:p-6 md:p-10 transition-colors">
      <div className="w-full max-w-[960px] min-h-[600px] bg-[#FAF9F6] dark:bg-[#111218] rounded-[28px] p-5 sm:p-8 md:p-10 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.08)] border border-black/[0.04] dark:border-white/[0.06] relative overflow-hidden flex flex-col justify-between">
        {/* Top Bar */}
        <div className="relative z-20 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <span className="relative w-7 h-7 rounded-full bg-[#16A34A] flex items-center justify-center shadow-sm group-hover:scale-105 transition">
              <span className="w-3.5 h-3.5 rounded-full bg-[#FAF9F6] dark:bg-[#111218] translate-x-[1px] -translate-y-[1px]" />
            </span>
            <span className="font-extrabold text-lg tracking-tight text-[#111215] dark:text-white">
              Smart-Perf°
            </span>
          </Link>

          <div className="flex items-center gap-2.5">
            <a
              href="https://github.com/Priyansu-Sekhar/Smart-Pref"
              target="_blank"
              rel="noreferrer"
              aria-label="Project GitHub Repository"
              className="w-9 h-9 rounded-full border border-gray-300 dark:border-white/15 flex items-center justify-center text-[#111215] dark:text-gray-200 hover:bg-black/5 dark:hover:bg-white/10 transition"
            >
              <Github className="w-4 h-4" />
            </a>
            <Link
              to={actionTo}
              state={actionState}
              aria-label={actionTitle}
              title={actionTitle}
              className="w-9 h-9 rounded-full bg-[#111215] dark:bg-white text-white dark:text-[#111215] flex items-center justify-center hover:opacity-85 transition shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Left Editorial Vector Illustration (Student on Growth Bars with Laptop) */}
        <svg
          viewBox="0 0 260 220"
          fill="none"
          aria-hidden="true"
          className="hidden md:block pointer-events-none select-none absolute bottom-6 left-6 lg:left-10 w-[235px] lg:w-[260px] z-0"
        >
          <line x1="8" y1="196" x2="248" y2="196" stroke="#1F2937" strokeWidth="1.5" className="dark:stroke-gray-600" />
          <rect x="48" y="144" width="46" height="52" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.5" />
          <path d="M62 184 Q74 176 76 156" stroke="#1F2937" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M71 160 L76 155 L80 161" stroke="#1F2937" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="94" y="120" width="52" height="76" fill="#F4D387" stroke="#1F2937" strokeWidth="1.5" />
          <line x1="72" y1="30" x2="77" y2="42" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" className="dark:stroke-gray-400" />
          <line x1="86" y1="24" x2="88" y2="38" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" className="dark:stroke-gray-400" />
          <line x1="60" y1="42" x2="68" y2="49" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" className="dark:stroke-gray-400" />
          <circle cx="94" cy="48" r="6" fill="#111215" />
          <circle cx="101" cy="56" r="10" fill="#111215" />
          <circle cx="105" cy="58" r="6.5" fill="#FDE6D8" />
          <path d="M88 68 L112 72 L116 98 L82 98 Z" fill="#111215" />
          <line x1="94" y1="76" x2="98" y2="79" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="103" y1="84" x2="107" y2="87" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="90" y1="88" x2="94" y2="91" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M84 98 L142 104 L162 152 L148 156 L130 118 L86 118 Z" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M106 118 L146 154 L136 164 L96 122 Z" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M150 154 L166 152 L172 162 L152 162 Z" fill="#111215" />
          <path d="M135 162 L148 164 L145 178 L131 171 Z" fill="#111215" />
          <path d="M126 98 L154 98 L166 70 L172 72 L158 103 L126 103 Z" fill="#16A34A" stroke="#1F2937" strokeWidth="1.3" strokeLinejoin="round" />
        </svg>

        {/* Right Editorial Vector Illustration (Rising Prediction Columns) */}
        <svg
          viewBox="0 0 240 190"
          fill="none"
          aria-hidden="true"
          className="hidden md:block pointer-events-none select-none absolute bottom-6 right-6 lg:right-10 w-[205px] lg:w-[230px] z-0"
        >
          <path
            d="M120 72 C112 56 130 44 142 54 C150 40 174 44 176 62 C192 64 196 84 182 94 C194 106 184 126 168 122"
            stroke="#1F2937"
            strokeWidth="1.4"
            fill="none"
            className="dark:stroke-gray-500"
          />
          <line x1="12" y1="168" x2="228" y2="168" stroke="#1F2937" strokeWidth="1.5" className="dark:stroke-gray-600" />
          <rect x="64" y="106" width="52" height="62" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.5" />
          <rect x="116" y="76" width="54" height="92" fill="#F4D387" stroke="#1F2937" strokeWidth="1.5" />
        </svg>

        {/* Centered White Auth Card */}
        <div className="relative z-10 w-full max-w-[370px] mx-auto my-8 bg-white dark:bg-[#171923] rounded-[22px] p-6 sm:p-8 shadow-[0_18px_50px_-14px_rgba(0,0,0,0.07)] border border-black/[0.04] dark:border-white/[0.08]">
          {children}
        </div>

        <div className="hidden md:block h-2" />
      </div>
    </div>
  );
}
