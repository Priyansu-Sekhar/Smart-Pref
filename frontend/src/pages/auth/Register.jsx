import React, { useState, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import AuthSceneLayout from '../../components/auth/AuthSceneLayout';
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

  const nameInputRef = useRef(null);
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

  const inputClass =
    'w-full pl-11 pr-4 py-3 rounded-2xl bg-[#F4F5F7]/90 dark:bg-[#1C1F2B]/90 border border-black/[0.04] dark:border-white/[0.06] text-sm font-medium text-[#111215] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#111215]/15 dark:focus:ring-white/20 transition';

  return (
    <AuthSceneLayout onDeskClick={() => nameInputRef.current?.focus()}>
      {/* Upper Primary Registration Card */}
      <div className="bg-white/92 dark:bg-[#13151C]/90 backdrop-blur-xl rounded-[24px] px-6 py-7 sm:px-8 sm:py-8 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.08)] border border-white/80 dark:border-white/10 text-center">
        <Link
          to="/"
          className="w-10 h-10 mx-auto rounded-full bg-[#111215] dark:bg-white text-white dark:text-[#111215] flex items-center justify-center shadow-sm hover:scale-105 transition"
          aria-label="Back to Smart-Perf Home"
        >
          <GraduationCap className="w-5 h-5" />
        </Link>

        <h1 className="mt-4 text-[22px] sm:text-2xl font-extrabold tracking-tight text-[#111215] dark:text-white">
          Create your Smart-Perf° Account
        </h1>
        <p className="mt-1.5 text-xs sm:text-[13px] text-gray-500 dark:text-gray-400 leading-relaxed max-w-xs mx-auto">
          {step === 1
            ? 'Set up your student credentials to unlock RandomForest grade predictions.'
            : 'Personalize your academic track for tailored cohort benchmarks.'}
        </p>

        {/* Minimalist 2-Step Tab Switcher */}
        <div className="mt-4 inline-flex items-center gap-1 p-1 rounded-full bg-[#F4F5F7] dark:bg-[#1C1F2B] border border-black/[0.04] dark:border-white/[0.06]">
          <button
            type="button"
            onClick={() => handleTabClick(1)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
              step === 1
                ? 'bg-[#111215] dark:bg-white text-white dark:text-[#111215] shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-[#111215] dark:hover:text-white'
            }`}
          >
            1. Account
          </button>
          <button
            type="button"
            onClick={() => handleTabClick(2)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition ${
              step === 2
                ? 'bg-[#111215] dark:bg-white text-white dark:text-[#111215] shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-[#111215] dark:hover:text-white'
            }`}
          >
            2. Academic Track
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70 text-red-600 dark:text-red-300 text-xs font-semibold text-left">
            {error}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleStep1Next} className="mt-5 space-y-2.5 text-left">
            <div className="relative">
              <User className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                ref={nameInputRef}
                type="text"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder="Full Name (e.g. Jordan Taylor)"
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
                placeholder="student@university.edu"
                autoComplete="email"
                aria-label="Email address"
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
                  placeholder="Password (min. 6 characters)"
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
              <Lock className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                placeholder="Confirm password"
                autoComplete="new-password"
                aria-label="Confirm password"
                className={inputClass}
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 mt-1 rounded-full bg-[#111215] hover:bg-[#23252C] dark:bg-white dark:hover:bg-gray-200 text-white dark:text-[#111215] font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleFinalSubmit} className="mt-5 space-y-3 text-left">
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
                className="w-full px-4 py-3 rounded-2xl bg-[#F4F5F7]/90 dark:bg-[#1C1F2B]/90 border border-black/[0.04] dark:border-white/[0.06] text-sm font-medium text-[#111215] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#111215]/15 dark:focus:ring-white/20 transition"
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
                className="px-4 py-3.5 rounded-full bg-[#F4F5F7] dark:bg-[#1C1F2B] text-gray-700 dark:text-gray-200 font-semibold text-sm hover:bg-gray-200 dark:hover:bg-[#252938] flex items-center justify-center gap-1.5 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 py-3.5 rounded-full bg-[#111215] hover:bg-[#23252C] dark:bg-white dark:hover:bg-gray-200 text-white dark:text-[#111215] font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Create Account</span>
                    <Check className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Lower Frosted Secondary Action Bar */}
      <div className="bg-white/65 dark:bg-[#13151C]/72 backdrop-blur-xl rounded-[20px] px-5 py-4 border border-white/75 dark:border-white/10 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.06)] flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-center sm:text-left">
          <p className="text-xs font-bold text-[#111215] dark:text-white">
            Already have an account?
          </p>
          <p className="text-[11px] text-gray-600 dark:text-gray-300">
            Sign in to view your forecasts and history.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/login"
            state={location.state}
            className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/95 dark:bg-[#1C1F2A] text-[#111215] dark:text-white hover:bg-white border border-black/[0.06] dark:border-white/10 text-xs font-bold shadow-sm transition"
          >
            Sign in
          </Link>
        </div>
      </div>
    </AuthSceneLayout>
  );
}
