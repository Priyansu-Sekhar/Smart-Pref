import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import {
  ArrowUpRight,
  ArrowRight,
  Play,
  Sparkles,
  Check,
  Moon,
  Sun,
  ShieldCheck,
  Layers,
  Brain,
  TrendingUp,
  Sliders,
  Clock,
  Zap,
  BarChart2,
  FileText
} from 'lucide-react';
import ScoreGauge from '../components/ui/ScoreGauge';
import GradeBadge from '../components/ui/GradeBadge';
import { localModelInference } from '../services/api';

export default function Landing() {
  const { isDarkMode, toggleTheme } = useTheme();
  const { isAuthenticated, logout } = useAuth();
  const [demoStudy, setDemoStudy] = useState(6);
  const [demoStress, setDemoStress] = useState(4);

  const computeDemoScore = (study, stress) =>
    localModelInference({
      study_hours: study,
      sleep_hours: 7.5,
      attendance_rate: 85.0,
      stress_level: stress,
      parent_education: 2,
      extracurricular: 1,
      age: 20,
    }).predicted_score;

  const [demoScore, setDemoScore] = useState(() => computeDemoScore(6, 4));

  // Dynamic preview calculation using aligned surrogate weights
  const handleStudyChange = (val) => {
    setDemoStudy(val);
    setDemoScore(computeDemoScore(val, demoStress));
  };

  const handleStressChange = (val) => {
    setDemoStress(val);
    setDemoScore(computeDemoScore(demoStudy, val));
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] dark:bg-[#07080A] p-2 sm:p-5 lg:p-7 flex flex-col justify-between transition-colors duration-300">
      {/* Outer Encased Canvas Card - Matching the Reference Border & Glow */}
      <div className="relative w-full max-w-[1440px] mx-auto bg-white dark:bg-[#0F1015] rounded-[28px] sm:rounded-[38px] lg:rounded-[44px] shadow-[0_10px_40px_-15px_rgba(0,0,0,0.06)] border border-black/[0.06] dark:border-white/[0.08] overflow-hidden flex flex-col justify-between">

        {/* Subtle Ambient Glow Behind Canvas */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[350px] bg-gradient-to-b from-indigo-500/10 via-purple-500/5 to-transparent blur-[120px] pointer-events-none" />

        {/* ================= TOP NAVIGATION ================= */}
        <header className="relative z-30 px-6 sm:px-10 lg:px-12 pt-7 pb-4 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-1 group">
            <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-[#111215] dark:text-white font-sans">
              Smart-Perf<span className="text-sm font-light text-gray-400 group-hover:text-black dark:group-hover:text-white transition-colors">°</span>
            </span>
          </Link>

          {/* Centered Pill Navigation (As in Reference) */}
          {/* <nav className="hidden md:flex items-center bg-[#F3F4F6]/90 dark:bg-[#181920]/90 backdrop-blur-md p-1.5 rounded-full border border-black/[0.04] dark:border-white/[0.06] shadow-sm">
            {[
              { id: 'features', label: 'Features' },
              { id: 'how-it-works', label: 'How it works' },
              { id: 'model', label: 'Dual Model' },
              { id: 'pricing', label: 'Predictor' },
            ].map((tab) => (
              <a
                key={tab.id}
                href={`#${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${activeTab === tab.id
                  ? 'bg-white dark:bg-[#252732] text-[#111215] dark:text-white shadow-sm font-semibold'
                  : 'text-gray-500 hover:text-gray-900 dark:hover:text-white'
                  }`}
              >
                {tab.label}
              </a>
            ))}
          </nav> */}

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-full text-gray-500 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 transition"
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {isAuthenticated ? (
              <>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="px-4 py-2 rounded-full border border-gray-200 dark:border-white/15 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5 transition"
                >
                  Logout
                </button>
                <Link
                  to="/dashboard"
                  className="group inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#111215] hover:bg-black dark:bg-white dark:text-black dark:hover:bg-gray-200 text-white text-xs font-semibold tracking-wide shadow-sm transition-all hover:scale-[1.02]"
                >
                  <span>Dashboard</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-full border border-gray-200 dark:border-white/15 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/5 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="group inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#111215] hover:bg-black dark:bg-white dark:text-black dark:hover:bg-gray-200 text-white text-xs font-semibold tracking-wide shadow-sm transition-all hover:scale-[1.02]"
                >
                  <span>Register</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </>
            )}
          </div>
        </header>

        {/* ================= HERO SECTION ================= */}
        <section className="relative pt-8 sm:pt-14 pb-12 px-6 sm:px-10 lg:px-16 text-center">

          {/* Rotating Circular Stamp on Top Right (Exact match to reference) */}
          <div className="absolute top-2 right-8 sm:right-14 hidden lg:flex flex-col items-center justify-center select-none pointer-events-none">
            <div className="relative w-28 h-28 flex items-center justify-center">
              {/* Rotating circular SVG text */}
              <svg className="w-full h-full animate-spin-slow" viewBox="0 0 100 100">
                <path
                  id="circlePath"
                  d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
                  fill="none"
                />
                <text className="text-[7.5px] uppercase font-bold tracking-[0.22em] fill-gray-400 dark:fill-gray-500">
                  <textPath href="#circlePath">
                    ✦ MORE FOCUSED YOU ✦ EVERYDAY ✦
                  </textPath>
                </text>
              </svg>
              {/* Center star */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-serif text-gray-700 dark:text-gray-300">✦</span>
              </div>
            </div>
          </div>

          {/* Main Editorial Headline */}
          <div className="max-w-4xl mx-auto space-y-4">
            <h1 className="font-serif text-[42px] sm:text-6xl md:text-7xl lg:text-[80px] font-normal tracking-[-0.03em] leading-[1.05] text-[#111215] dark:text-white">
              A clearer mind <br />
              <span className="italic font-normal font-serif text-black/90 dark:text-white/90">
                for a brighter you.
              </span>
            </h1>

            <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base max-w-lg mx-auto leading-relaxed font-sans font-normal pt-1">
              Smart-Perf helps you capture study habits, organize your routine, and stay focused — all in one beautiful space.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#111215] hover:bg-black dark:bg-white dark:text-black dark:hover:bg-gray-100 text-white text-xs sm:text-sm font-semibold tracking-wide shadow-md hover:scale-[1.02] transition-all"
              >
                <span>Get started free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to="/predict"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white dark:bg-[#181920] border border-gray-200/80 dark:border-white/10 hover:border-gray-400 text-gray-800 dark:text-gray-200 text-xs sm:text-sm font-medium shadow-sm transition hover:bg-gray-50 dark:hover:bg-white/5"
              >
                <div className="w-4 h-4 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center">
                  <Play className="w-2 h-2 fill-current ml-0.5" />
                </div>
                <span>Try live predictor</span>
              </Link>
            </div>
          </div>

          {/* ================= CENTRAL COMPOSITION WITH CONNECTING CARDS ================= */}
          <div className="relative mt-12 sm:mt-16 max-w-5xl mx-auto min-h-[460px] sm:min-h-[540px] flex items-end justify-center">

            {/* Connecting SVG Curves from Center to Side Floating Cards */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none hidden md:block"
              viewBox="0 0 1000 500"
              fill="none"
            >
              {/* Left connector spline line */}
              <path
                d="M 180 180 C 220 220, 320 280, 440 310"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeDasharray="4 4"
                className="text-gray-300 dark:text-gray-700"
              />
              {/* Right connector spline line */}
              <path
                d="M 820 210 C 780 250, 680 300, 560 320"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeDasharray="4 4"
                className="text-gray-300 dark:text-gray-700"
              />
            </svg>

            {/* Left Floating Card: "Turn thoughts into progress" */}
            <div className="hidden md:flex absolute top-4 left-2 lg:left-6 z-20 flex-col text-left p-5 w-56 rounded-3xl bg-white/85 dark:bg-[#181922]/85 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.06)] animate-subtle-float">
              <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-white/10 flex items-center justify-center mb-3 text-black dark:text-white">
                {/* Audio/waveform icon */}
                <div className="flex items-center gap-0.5 h-3.5">
                  <span className="w-0.5 h-2 bg-current rounded-full" />
                  <span className="w-0.5 h-3.5 bg-current rounded-full" />
                  <span className="w-0.5 h-1.5 bg-current rounded-full" />
                  <span className="w-0.5 h-3 bg-current rounded-full" />
                </div>
              </div>
              <h4 className="font-bold text-sm text-[#111215] dark:text-white tracking-tight leading-snug">
                Turn habits into progress.
              </h4>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 leading-normal font-sans">
                Calibrate study, sleep and stress in real-time.
              </p>
            </div>

            {/* Right Floating Card: "Ideas, anytime, anywhere" */}
            <div className="hidden md:flex absolute top-16 right-2 lg:right-6 z-20 flex-col text-left p-5 w-56 rounded-3xl bg-white/85 dark:bg-[#181922]/85 backdrop-blur-xl border border-black/[0.06] dark:border-white/[0.08] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.06)] animate-subtle-float-delay">
              <div className="flex items-center -space-x-1.5 mb-3">
                <img className="w-6 h-6 rounded-full border-2 border-white dark:border-[#181922] object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80" alt="avatar" />
                <img className="w-6 h-6 rounded-full border-2 border-white dark:border-[#181922] object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80" alt="avatar" />
                <img className="w-6 h-6 rounded-full border-2 border-white dark:border-[#181922] object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80" alt="avatar" />
                <span className="w-6 h-6 rounded-full bg-gray-100 dark:bg-white/10 text-[10px] font-bold text-gray-600 dark:text-gray-300 flex items-center justify-center border-2 border-white dark:border-[#181922]">
                  +
                </span>
              </div>
              <h4 className="font-bold text-sm text-[#111215] dark:text-white tracking-tight leading-snug">
                Predictions, anytime, anywhere.
              </h4>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 leading-normal font-sans">
                Dual ML regression & classification models.
              </p>
            </div>

            {/* Central Subject Portrait & Cylindrical Orbiting Glass Cards */}
            <div className="relative w-full max-w-lg mx-auto flex flex-col items-center">

              {/* Contemplative Student Portrait (Artistic Black & White Monochrome) */}
              <div className="relative w-72 sm:w-84 md:w-96 h-80 sm:h-96 rounded-t-full overflow-hidden flex items-end justify-center">
                <img
                  src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80"
                  alt="Student contemplating with clarity"
                  className="w-full h-full object-cover object-top grayscale contrast-125 brightness-95 transform scale-105"
                />
                {/* Gentle vignette gradient into base */}
                <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent dark:from-[#0F1015] dark:via-transparent" />
              </div>

              {/* 3D Orbiting Cylindrical Glass Cards Layer */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">

                {/* Floating Card: Focus (Top left of head) */}
                <div className="absolute top-16 left-2 sm:-left-4 z-20 pointer-events-auto p-3 sm:p-3.5 rounded-2xl bg-white/70 dark:bg-[#1B1D26]/70 backdrop-blur-xl border border-white/60 dark:border-white/10 shadow-lg text-left transform -rotate-6 hover:rotate-0 transition-transform">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span className="text-xs font-bold text-gray-900 dark:text-white">Focus</span>
                  </div>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">Deep study, bigger results</p>
                </div>

                {/* Floating Card: Ideas / Habits (Center-left) */}
                <div className="absolute top-44 left-6 sm:left-2 z-20 pointer-events-auto p-3 sm:p-3.5 rounded-2xl bg-white/80 dark:bg-[#1B1D26]/80 backdrop-blur-xl border border-white/60 dark:border-white/10 shadow-xl text-left transform -rotate-2 hover:scale-105 transition-all">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-md bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 flex items-center justify-center text-[10px]">
                      💡
                    </div>
                    <span className="text-xs font-bold text-gray-900 dark:text-white">Habits</span>
                  </div>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">Sleep & Attendance</p>
                </div>

                {/* Floating Card: Plan / Forecast (Right of head) */}
                <div className="absolute top-28 right-2 sm:-right-4 z-20 pointer-events-auto p-3 sm:p-3.5 rounded-2xl bg-white/70 dark:bg-[#1B1D26]/70 backdrop-blur-xl border border-white/60 dark:border-white/10 shadow-lg text-left transform rotate-6 hover:rotate-0 transition-transform">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    <span className="text-xs font-bold text-gray-900 dark:text-white">Forecast</span>
                  </div>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">Grade A · 85.3 score</p>
                </div>

                {/* Floating Aesthetic Mini-Preview Cards (Matching the mountain / moon photography cards in reference) */}
                <div className="absolute bottom-12 left-0 sm:-left-12 w-24 h-16 rounded-xl overflow-hidden shadow-md transform -rotate-12 border border-white/50 hidden sm:block">
                  <img src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=300&q=80" alt="Mountain" className="w-full h-full object-cover grayscale" />
                </div>

                <div className="absolute bottom-12 right-0 sm:-right-10 w-24 h-16 rounded-xl overflow-hidden shadow-md transform rotate-12 border border-white/50 hidden sm:block">
                  <img src="https://images.unsplash.com/photo-1532693322450-2cb5c511067d?auto=format&fit=crop&w=300&q=80" alt="Night sky" className="w-full h-full object-cover grayscale" />
                </div>
              </div>
            </div>

            {/* Bottom Left Trust Stat & Avatars */}
            <div className="absolute bottom-4 left-4 sm:left-8 z-20 text-left space-y-2 hidden sm:block">
              <p className="text-xs text-gray-400 font-medium">
                Trusted by 50,000+ <br />
                students worldwide.
              </p>
              <div className="flex items-center -space-x-1.5">
                <img className="w-6 h-6 rounded-full border-2 border-white dark:border-[#0F1015] object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80" alt="avatar" />
                <img className="w-6 h-6 rounded-full border-2 border-white dark:border-[#0F1015] object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80" alt="avatar" />
                <img className="w-6 h-6 rounded-full border-2 border-white dark:border-[#0F1015] object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80" alt="avatar" />
                <span className="w-6 h-6 rounded-full bg-gray-100 dark:bg-white/10 text-[10px] font-bold text-gray-600 dark:text-gray-300 flex items-center justify-center border-2 border-white dark:border-[#0F1015]">
                  +
                </span>
              </div>
            </div>

            {/* Bottom Right Minimalism Mantra (Exact match to reference) */}
            <div className="absolute bottom-4 right-4 sm:right-8 z-20 text-right space-y-1 hidden sm:block">
              <div className="flex justify-end text-gray-700 dark:text-gray-300 mb-1">
                <span className="text-sm font-serif">✦</span>
              </div>
              <div className="flex items-center gap-2 justify-end">
                <span className="w-6 h-[1px] bg-gray-300 dark:bg-gray-700 inline-block" />
                <p className="text-xs text-gray-500 dark:text-gray-400 font-sans leading-tight">
                  Less chaos. <br />
                  More clarity.
                </p>
              </div>
            </div>

          </div>

        </section>

        {/* ================= INTERACTIVE MODEL EXPERIENCE STRIP ================= */}
        <section id="features" className="px-6 sm:px-12 py-16 border-t border-black/[0.05] dark:border-white/[0.06] bg-gray-50/50 dark:bg-black/20">
          <div className="max-w-4xl mx-auto">
            <div className="text-center space-y-2 mb-10">
              <span className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Interactive Model Preview
              </span>
              <h3 className="font-serif text-3xl sm:text-4xl text-[#111215] dark:text-white">
                Simulate Your Score in Seconds
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 max-w-md mx-auto">
                Move the sliders to see how study hours and stress level impact predicted grades in real-time.
              </p>
            </div>

            {/* Minimalist interactive card */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#14151D] border border-black/[0.06] dark:border-white/[0.08] shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8 items-center">

              <div className="space-y-6">
                {/* Slider 1: Study */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-gray-700 dark:text-gray-300">Daily Study Hours</span>
                    <span className="font-mono font-bold text-sm">{demoStudy} hrs/day</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="14"
                    step="1"
                    value={demoStudy}
                    onChange={(e) => handleStudyChange(parseInt(e.target.value, 10))}
                    className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-gray-400">
                    <span>1 hr</span>
                    <span>7 hrs (Balanced)</span>
                    <span>14 hrs</span>
                  </div>
                </div>

                {/* Slider 2: Stress */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-gray-700 dark:text-gray-300">Stress Level (1-10)</span>
                    <span className="font-mono font-bold text-sm">{demoStress}/10 {demoStress <= 3 ? '😊' : demoStress <= 6 ? '😐' : '😰'}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="1"
                    value={demoStress}
                    onChange={(e) => handleStressChange(parseInt(e.target.value, 10))}
                    className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-gray-400">
                    <span>Low Stress</span>
                    <span>Moderate</span>
                    <span>High Stress</span>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    to="/predict"
                    className="w-full py-3 rounded-full bg-[#111215] hover:bg-black dark:bg-white dark:text-black text-white text-xs font-semibold flex items-center justify-center gap-2 transition"
                  >
                    <span>Open Full 7-Parameter Predictor</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Gauge & Live Outcome */}
              <div className="flex flex-col items-center justify-center p-6 rounded-2xl bg-gray-50 dark:bg-[#1A1C24] border border-black/[0.04] dark:border-white/[0.06]">
                <ScoreGauge score={demoScore} size={180} />
                <div className="mt-3 flex items-center gap-3">
                  <GradeBadge grade={demoScore >= 90 ? 'O' : demoScore >= 80 ? 'E' : demoScore >= 70 ? 'A' : demoScore >= 60 ? 'B' : demoScore >= 50 ? 'C' : demoScore >= 40 ? 'D' : 'F'} size="md" />
                  <span className="text-xs font-semibold text-gray-600 dark:text-gray-300">
                    {demoScore >= 90 ? 'Outstanding Honors' : demoScore >= 80 ? 'Excellent Standing' : demoScore >= 65 ? 'Solid Standing' : 'Needs Optimization'}
                  </span>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* ================= FOOTER / MINIMAL BAR ================= */}
        <footer className="px-6 sm:px-12 py-8 border-t border-black/[0.05] dark:border-white/[0.06] flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-4">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-gray-800 dark:text-white">Smart-Perf°</span>
            <span>— A clearer mind for higher scores.</span>
          </div>

          <div className="flex items-center gap-6">
            <Link to="/predict" className="hover:text-black dark:hover:text-white transition">Predictor</Link>
            <Link to="/dashboard" className="hover:text-black dark:hover:text-white transition">Dashboard</Link>
            <Link to="/analytics" className="hover:text-black dark:hover:text-white transition">Analytics</Link>
            <Link to="/login" className="hover:text-black dark:hover:text-white transition">Sign In</Link>
          </div>

          <p>© {new Date().getFullYear()} Smart-Perf° AI.</p>
        </footer>

      </div>
    </div>
  );
}
