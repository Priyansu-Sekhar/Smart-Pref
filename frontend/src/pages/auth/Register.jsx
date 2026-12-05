import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import confetti from 'canvas-confetti';
import {
  Mail,
  Lock,
  User,
  ArrowRight,
  ArrowLeft,
  Check,
  BookOpen,
  Calendar,
  Eye,
  EyeOff,
  Github,
  Send,
} from 'lucide-react';

export default function Register() {
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    age: '20',
    major: 'STEM',
    currentYear: '2nd Year',
  });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from?.pathname || '/dashboard';

  const getPasswordStrength = (pass) => {
    let score = 0;
    if (pass.length >= 6) score++;
    if (pass.length >= 10) score++;
    if (/[A-Z]/.test(pass) && /[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  const strength = getPasswordStrength(formData.password);
  const strengthLabels = ['Too Weak', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = [
    'bg-red-500',
    'bg-orange-500',
    'bg-amber-500',
    'bg-blue-500',
    'bg-emerald-500',
  ];

  const handleStep1Next = (e) => {
    e.preventDefault();
    setError('');

    if (!formData.fullName.trim()) {
      setError('Please provide your full name.');
      return;
    }
    if (!formData.email.includes('@')) {
      setError('Please provide a valid university or personal email.');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setStep(2);
  };

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const parsedAge = parseInt(formData.age, 10);
    if (Number.isNaN(parsedAge) || parsedAge < 15 || parsedAge > 30) {
      setError('Student age must be between 15 and 30.');
      return;
    }

    setIsLoading(true);
    const res = await register({ ...formData, age: parsedAge });
    setIsLoading(false);

    if (!res?.ok) {
      setError(res?.error || 'Could not create account. Please try again.');
      if ((res?.error || '').toLowerCase().includes('email')) {
        setStep(1);
      }
      return;
    }

    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {}

    navigate(redirectTarget, { replace: true });
  };

  const inputClass =
    'w-full pl-11 pr-4 py-3 rounded-2xl bg-[#F4F4F4] dark:bg-[#1F2230] border border-black/[0.04] dark:border-white/[0.06] text-sm font-medium text-[#111215] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#EA7332]/35 transition';

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#E7E7E9] dark:bg-[#08090C] p-3 sm:p-6 md:p-10 transition-colors">
      {/* Main Editorial Stage Card */}
      <div className="w-full max-w-[960px] min-h-[600px] bg-[#FAF9F6] dark:bg-[#111218] rounded-[28px] p-5 sm:p-8 md:p-10 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.08)] border border-black/[0.04] dark:border-white/[0.06] relative overflow-hidden flex flex-col justify-between">
        {/* Top Bar */}
        <div className="relative z-20 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <span className="relative w-7 h-7 rounded-full bg-[#EA7332] flex items-center justify-center shadow-sm group-hover:scale-105 transition">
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
              to="/login"
              state={location.state}
              aria-label="Go to Sign In"
              title="Sign In"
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
          {/* Baseline */}
          <line x1="8" y1="196" x2="248" y2="196" stroke="#1F2937" strokeWidth="1.5" className="dark:stroke-gray-600" />
          {/* Left short bar */}
          <rect x="48" y="144" width="46" height="52" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.5" />
          <path d="M62 184 Q74 176 76 156" stroke="#1F2937" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M71 160 L76 155 L80 161" stroke="#1F2937" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {/* Tall amber bar */}
          <rect x="94" y="120" width="52" height="76" fill="#F4D387" stroke="#1F2937" strokeWidth="1.5" />
          {/* Spark ticks above student */}
          <line x1="72" y1="30" x2="77" y2="42" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" className="dark:stroke-gray-400" />
          <line x1="86" y1="24" x2="88" y2="38" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" className="dark:stroke-gray-400" />
          <line x1="60" y1="42" x2="68" y2="49" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" className="dark:stroke-gray-400" />
          {/* Student hair + head */}
          <circle cx="94" cy="48" r="6" fill="#111215" />
          <circle cx="101" cy="56" r="10" fill="#111215" />
          <circle cx="105" cy="58" r="6.5" fill="#FDE6D8" />
          {/* Patterned shirt */}
          <path d="M88 68 L112 72 L116 98 L82 98 Z" fill="#111215" />
          <line x1="94" y1="76" x2="98" y2="79" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="103" y1="84" x2="107" y2="87" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="90" y1="88" x2="94" y2="91" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
          {/* Seated pants + legs */}
          <path d="M84 98 L142 104 L162 152 L148 156 L130 118 L86 118 Z" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M106 118 L146 154 L136 164 L96 122 Z" fill="#FFFFFF" stroke="#1F2937" strokeWidth="1.5" strokeLinejoin="round" />
          {/* Shoes */}
          <path d="M150 154 L166 152 L172 162 L152 162 Z" fill="#111215" />
          <path d="M135 162 L148 164 L145 178 L131 171 Z" fill="#111215" />
          {/* Coral laptop */}
          <path d="M126 98 L154 98 L166 70 L172 72 L158 103 L126 103 Z" fill="#EA7332" stroke="#1F2937" strokeWidth="1.3" strokeLinejoin="round" />
        </svg>

        {/* Right Editorial Vector Illustration (Rising Prediction Columns) */}
        <svg
          viewBox="0 0 240 190"
          fill="none"
          aria-hidden="true"
          className="hidden md:block pointer-events-none select-none absolute bottom-6 right-6 lg:right-10 w-[205px] lg:w-[230px] z-0"
        >
          {/* Decorative cloud outline behind tall bar */}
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

        {/* Centered Clean White Registration Card */}
        <div className="relative z-10 w-full max-w-[370px] mx-auto my-8 bg-white dark:bg-[#171923] rounded-[22px] p-6 sm:p-8 shadow-[0_18px_50px_-14px_rgba(0,0,0,0.07)] border border-black/[0.04] dark:border-white/[0.08]">
          <div className="flex items-start justify-between gap-2">
            <h1 className="text-[22px] sm:text-2xl font-extrabold leading-tight tracking-tight text-[#111215] dark:text-white">
              Let&apos;s
              <br />
              Start Predicting
            </h1>
            <span className="mt-1 px-2.5 py-1 rounded-full bg-[#FAF9F6] dark:bg-[#1F2230] border border-black/[0.05] dark:border-white/[0.08] text-[10px] font-bold text-gray-500 dark:text-gray-400">
              Step {step}/2
            </span>
          </div>

          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            {step === 1
              ? 'Create your student account to continue'
              : 'Set your academic track for cohort benchmarks'}
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70 text-red-600 dark:text-red-300 text-xs font-semibold">
              {error}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleStep1Next} className="mt-5 space-y-2.5">
              <div className="relative">
                <User className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Your Full Name"
                  autoComplete="name"
                  aria-label="Full Name"
                  className={inputClass}
                  required
                />
              </div>

              <div className="relative">
                <Mail className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Your Email"
                  autoComplete="email"
                  aria-label="Email Address"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Your Password"
                    autoComplete="new-password"
                    aria-label="Password"
                    className={`${inputClass} pr-11`}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {formData.password && (
                  <div className="mt-2 px-1 space-y-1">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((seg) => (
                        <div
                          key={seg}
                          className={`h-1 rounded-full transition-colors ${
                            strength >= seg ? strengthColors[strength] : 'bg-gray-200 dark:bg-gray-700'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex justify-between text-[10px] text-gray-400">
                      <span>Password strength</span>
                      <span className="font-semibold text-gray-600 dark:text-gray-300">
                        {strengthLabels[strength]}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="relative">
                <Lock className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Confirm Password"
                  autoComplete="new-password"
                  aria-label="Confirm Password"
                  className={inputClass}
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 mt-1 rounded-2xl bg-[#EA7332] hover:bg-[#D96324] text-white font-bold text-sm shadow-sm shadow-[#EA7332]/25 transition flex items-center justify-center gap-2"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleFinalSubmit} className="mt-5 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider px-1">
                  Student Age (15 – 30)
                </label>
                <input
                  type="number"
                  min="15"
                  max="30"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  className="w-full px-4 py-3 rounded-2xl bg-[#F4F4F4] dark:bg-[#1F2230] border border-black/[0.04] dark:border-white/[0.06] text-sm font-medium text-[#111215] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#EA7332]/35 transition"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider px-1">
                  Academic Major / Track
                </label>
                <div className="relative">
                  <BookOpen className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <select
                    value={formData.major}
                    onChange={(e) => setFormData({ ...formData, major: e.target.value })}
                    className={inputClass}
                  >
                    <option value="STEM">STEM (Science, Tech, Engineering, Math)</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Data Science & AI">Data Science & AI</option>
                    <option value="Business">Business & Finance</option>
                    <option value="Humanities">Humanities & Social Sciences</option>
                    <option value="Arts">Arts & Design</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-1 uppercase tracking-wider px-1">
                  Current Year of Study
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <select
                    value={formData.currentYear}
                    onChange={(e) => setFormData({ ...formData, currentYear: e.target.value })}
                    className={inputClass}
                  >
                    <option value="1st Year">1st Year (Freshman)</option>
                    <option value="2nd Year">2nd Year (Sophomore)</option>
                    <option value="3rd Year">3rd Year (Junior)</option>
                    <option value="4th Year">4th Year (Senior)</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-3.5 rounded-2xl border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-200 font-semibold text-sm hover:bg-gray-50 dark:hover:bg-white/5 flex items-center justify-center gap-1.5 transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 py-3.5 rounded-2xl bg-[#EA7332] hover:bg-[#D96324] text-white font-bold text-sm shadow-sm shadow-[#EA7332]/25 transition flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Sign Up</span>
                      <Check className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          <p className="mt-5 text-center text-xs text-gray-400 dark:text-gray-500">
            Already Have An Account?{' '}
            <Link
              to="/login"
              state={location.state}
              className="font-bold text-[#111215] dark:text-white hover:text-[#EA7332] dark:hover:text-[#EA7332] transition"
            >
              Login
            </Link>
          </p>
        </div>

        {/* Bottom Balance Spacer */}
        <div className="hidden md:block h-2" />
      </div>
    </div>
  );
}
