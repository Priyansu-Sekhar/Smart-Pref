import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import confetti from 'canvas-confetti';
import {
  GraduationCap,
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
  ChevronDown,
  Sparkles,
  Activity,
} from 'lucide-react';

export default function Register() {
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showTrackInfo, setShowTrackInfo] = useState(false);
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

  const { register, loginAsDemo } = useAuth();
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
    'bg-[#84CC16]',
  ];

  const validateStep1 = () => {
    if (!formData.fullName.trim()) {
      setError('Please provide your full name.');
      return false;
    }
    if (!formData.email.includes('@')) {
      setError('Please provide a valid university or personal email.');
      return false;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return false;
    }
    return true;
  };

  const handleStep1Next = (e) => {
    e.preventDefault();
    setError('');
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleTabClick = (targetStep) => {
    setError('');
    if (targetStep === 1) {
      setStep(1);
      return;
    }
    if (validateStep1()) {
      setStep(2);
    }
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

  const handleQuickExplore = (targetPath) => {
    loginAsDemo();
    navigate(targetPath, { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-[#090A0D] p-4 sm:p-8 transition-colors">
      <div className="w-full max-w-[1040px] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left Feature / Welcome Card */}
        <div className="lg:col-span-6 bg-[#F2F4F7] dark:bg-[#13151C] rounded-[24px] p-6 sm:p-10 flex flex-col items-center justify-between text-center min-h-[340px] lg:min-h-[600px] relative overflow-hidden border border-black/[0.03] dark:border-white/[0.06]">
          <Link
            to="/"
            className="inline-flex items-center gap-2 self-start z-10 group"
            aria-label="Back to Smart-Perf Home"
          >
            <div className="w-8 h-8 rounded-lg bg-[#A3E635]/25 text-[#4D7C0F] dark:text-[#A3E635] flex items-center justify-center group-hover:scale-105 transition">
              <GraduationCap className="w-4 h-4" />
            </div>
            <span className="text-sm font-extrabold tracking-tight text-[#111215] dark:text-white">
              Smart-Perf°
            </span>
          </Link>

          <div className="flex-1 flex flex-col items-center justify-center py-4 w-full">
            <img
              src={`${import.meta.env.BASE_URL}signup_3d_cube.jpg`}
              alt="Smart-Perf AI academic forecasting cube"
              className="w-full max-w-[260px] sm:max-w-[300px] object-contain select-none mix-blend-multiply dark:mix-blend-normal dark:rounded-2xl"
            />

            <h2 className="mt-4 text-xl sm:text-2xl font-extrabold tracking-tight text-[#111215] dark:text-white">
              Join{' '}
              <span className="text-[#78C814] dark:text-[#A3E635]">
                Smart-Perf° AI
              </span>{' '}
              grade forecasting
            </h2>
          </div>

          {/* 3-Column Benchmark Card */}
          <div className="w-full max-w-[430px] bg-white dark:bg-[#1A1D27] border border-gray-100 dark:border-white/[0.06] rounded-2xl p-4 sm:p-5 grid grid-cols-3 divide-x divide-gray-100 dark:divide-white/[0.06] shadow-[0_6px_24px_-8px_rgba(0,0,0,0.06)] z-10">
            <div className="px-2">
              <p className="text-sm sm:text-base font-extrabold text-[#111215] dark:text-white font-mono">
                0.931 R²
              </p>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5 leading-tight">
                RandomForest Fit
              </p>
            </div>
            <div className="px-2">
              <p className="text-sm sm:text-base font-extrabold text-[#111215] dark:text-white font-mono">
                7 Tiers
              </p>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5 leading-tight">
                O–F Grade Scale
              </p>
            </div>
            <div className="px-2">
              <p className="text-sm sm:text-base font-extrabold text-[#111215] dark:text-white font-mono">
                1,000+
              </p>
              <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-0.5 leading-tight">
                Student Profiles
              </p>
            </div>
          </div>
        </div>

        {/* Right Create an Account Form Column */}
        <div className="lg:col-span-6 w-full max-w-[380px] mx-auto space-y-5 py-2">
          <div className="space-y-3">
            <h1 className="text-[28px] sm:text-[32px] leading-tight font-extrabold tracking-tight text-[#111215] dark:text-white">
              Create an Account
            </h1>

            {/* Clean Step Tab Bar */}
            <div className="flex items-center gap-5 text-sm">
              <button
                type="button"
                onClick={() => handleTabClick(1)}
                className={`font-bold transition pb-1 border-b-2 ${
                  step === 1
                    ? 'text-[#111215] dark:text-white border-[#111215] dark:border-[#A3E635]'
                    : 'text-gray-400 dark:text-gray-500 border-transparent hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Account
              </button>
              <button
                type="button"
                onClick={() => handleTabClick(2)}
                className={`font-bold transition pb-1 border-b-2 ${
                  step === 2
                    ? 'text-[#111215] dark:text-white border-[#111215] dark:border-[#A3E635]'
                    : 'text-gray-400 dark:text-gray-500 border-transparent hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Academic Track
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/70 text-red-600 dark:text-red-300 text-xs font-semibold">
              {error}
            </div>
          )}

          {step === 1 ? (
            <form onSubmit={handleStep1Next} className="space-y-3.5">
              <div className="relative">
                <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Full Name (e.g. Jordan Taylor)"
                  autoComplete="name"
                  aria-label="Full Name"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F4F5F7] dark:bg-[#1B1D27] border border-transparent focus:border-[#84CC16]/50 text-sm font-medium text-[#111215] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#A3E635]/40 transition"
                  required
                />
              </div>

              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="Please enter university email"
                  autoComplete="email"
                  aria-label="Email Address"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F4F5F7] dark:bg-[#1B1D27] border border-transparent focus:border-[#84CC16]/50 text-sm font-medium text-[#111215] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#A3E635]/40 transition"
                  required
                />
              </div>

              <div>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Password (min. 6 characters)"
                    autoComplete="new-password"
                    aria-label="Password"
                    className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#F4F5F7] dark:bg-[#1B1D27] border border-transparent focus:border-[#84CC16]/50 text-sm font-medium text-[#111215] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#A3E635]/40 transition"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {formData.password && (
                  <div className="mt-2 space-y-1">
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
                    <div className="flex justify-between text-[11px] text-gray-400">
                      <span>Password strength</span>
                      <span className="font-semibold text-gray-600 dark:text-gray-300">
                        {strengthLabels[strength]}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Confirm password"
                  autoComplete="new-password"
                  aria-label="Confirm Password"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F4F5F7] dark:bg-[#1B1D27] border border-transparent focus:border-[#84CC16]/50 text-sm font-medium text-[#111215] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#A3E635]/40 transition"
                  required
                />
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => setShowTrackInfo(!showTrackInfo)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:text-[#111215] dark:hover:text-white transition"
                >
                  <span>Academic calibration details</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${showTrackInfo ? 'rotate-180' : ''}`}
                  />
                </button>
                {showTrackInfo && (
                  <p className="mt-1.5 text-[11px] text-gray-500 dark:text-gray-400 bg-[#F4F5F7] dark:bg-[#1B1D27] rounded-xl p-2.5 leading-relaxed">
                    Next step captures your age (15–30), major, and study year to personalize your ML cohort benchmarks.
                  </p>
                )}
              </div>

              <p className="text-[11px] text-gray-400 dark:text-gray-500 leading-relaxed pt-1">
                Clicking continue sets up your Smart-Perf° profile and prediction history workspace.
              </p>

              <button
                type="submit"
                className="w-full py-3.5 rounded-full bg-[#A3E635] hover:bg-[#93D826] text-[#111215] font-bold text-sm shadow-sm transition flex items-center justify-center gap-2"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleFinalSubmit} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">
                  Student Age (15 – 30)
                </label>
                <input
                  type="number"
                  min="15"
                  max="30"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-[#F4F5F7] dark:bg-[#1B1D27] border border-transparent focus:border-[#84CC16]/50 text-sm font-medium text-[#111215] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A3E635]/40 transition"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">
                  Academic Major / Track
                </label>
                <div className="relative">
                  <BookOpen className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <select
                    value={formData.major}
                    onChange={(e) => setFormData({ ...formData, major: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F4F5F7] dark:bg-[#1B1D27] border border-transparent focus:border-[#84CC16]/50 text-sm font-medium text-[#111215] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A3E635]/40 transition"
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
                <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">
                  Current Year of Study
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                  <select
                    value={formData.currentYear}
                    onChange={(e) => setFormData({ ...formData, currentYear: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F4F5F7] dark:bg-[#1B1D27] border border-transparent focus:border-[#84CC16]/50 text-sm font-medium text-[#111215] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#A3E635]/40 transition"
                  >
                    <option value="1st Year">1st Year (Freshman)</option>
                    <option value="2nd Year">2nd Year (Sophomore)</option>
                    <option value="3rd Year">3rd Year (Junior)</option>
                    <option value="4th Year">4th Year (Senior)</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-3.5 rounded-full bg-[#F4F5F7] dark:bg-[#1B1D27] text-gray-700 dark:text-gray-200 font-bold text-sm hover:bg-gray-200 dark:hover:bg-[#232634] flex items-center justify-center gap-1.5 transition"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 py-3.5 rounded-full bg-[#A3E635] hover:bg-[#93D826] text-[#111215] font-bold text-sm shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-[#111215] border-t-transparent rounded-full animate-spin" />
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

          <p className="text-center text-xs text-gray-500 dark:text-gray-400">
            Already have an account?{' '}
            <Link
              to="/login"
              state={location.state}
              className="font-bold text-[#111215] dark:text-white underline underline-offset-2 hover:text-[#65A30D] dark:hover:text-[#A3E635] transition"
            >
              Log in
            </Link>
          </p>

          <div className="pt-2 space-y-3">
            <div className="relative flex items-center justify-center">
              <div className="border-t border-gray-100 dark:border-white/[0.06] w-full" />
              <span className="bg-white dark:bg-[#090A0D] px-3 text-[11px] text-gray-400 whitespace-nowrap">
                Or explore immediately
              </span>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => handleQuickExplore('/dashboard')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#13151C] border border-gray-200 dark:border-white/10 text-xs font-bold text-[#111215] dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-[#1C1E27] transition shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
                title="Explore Dashboard as Demo Student"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#65A30D] dark:text-[#A3E635]" />
                <span>Demo Guest</span>
              </button>
              <button
                type="button"
                onClick={() => handleQuickExplore('/predict')}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#13151C] border border-gray-200 dark:border-white/10 text-xs font-bold text-[#111215] dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-[#1C1E27] transition shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
                title="Open Live Performance Predictor"
              >
                <Activity className="w-3.5 h-3.5 text-[#1E6BFF]" />
                <span>Live Predictor</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
