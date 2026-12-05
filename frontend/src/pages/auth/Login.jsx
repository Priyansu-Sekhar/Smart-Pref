import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
} from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoNotice('');

    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    const res = await login(email, password);
    setIsLoading(false);

    if (res?.ok) {
      navigate(redirectTarget, { replace: true });
    } else {
      setError(res?.error || 'Sign-in failed. Please verify your email and password.');
    }
  };

  const handleDemoAccess = (targetPath = redirectTarget) => {
    loginAsDemo();
    navigate(targetPath, { replace: true });
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-start pt-8 sm:pt-12 pb-44 sm:pb-60 md:pb-72 bg-white dark:bg-[#090A0D] overflow-hidden px-4 transition-colors">
      {/* Pixel-Art Study Room Panorama Backdrop */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center overflow-hidden bg-gradient-to-b from-white via-[#BDD0D6]/55 to-[#BDD0D6] dark:from-[#090A0D] dark:via-[#141A21]/60 dark:to-[#141A21]">
        <img
          src={`${import.meta.env.BASE_URL}signin_pixel_room.png`}
          alt=""
          style={{ imageRendering: 'pixelated' }}
          className="w-full max-w-[1440px] h-auto min-h-[220px] sm:min-h-[260px] object-cover sm:object-contain object-bottom select-none dark:opacity-55"
        />
        <div className="absolute inset-x-0 top-0 h-24 sm:h-32 bg-gradient-to-b from-white via-white/70 to-transparent dark:from-[#090A0D] dark:via-[#090A0D]/75 dark:to-transparent" />
        <div className="absolute inset-y-0 left-0 w-10 sm:w-24 bg-gradient-to-r from-white/90 to-transparent dark:from-[#090A0D]/90 dark:to-transparent" />
        <div className="absolute inset-y-0 right-0 w-10 sm:w-24 bg-gradient-to-l from-white/90 to-transparent dark:from-[#090A0D]/90 dark:to-transparent" />
      </div>

      {/* Centered Stacked Glassmorphic Cards */}
      <div className="relative z-10 w-full max-w-[460px] space-y-3">
        {/* Upper Primary Sign-In Card */}
        <div className="   px-6 py-7 sm:px-8 sm:py-8 text-center">
          <Link
            to="/"
            className="w-10 h-10 mx-auto rounded-full bg-[#111215] dark:bg-white text-white dark:text-[#111215] flex items-center justify-center shadow-sm hover:scale-105 transition"
            aria-label="Back to Smart-Perf Home"
          >
            <GraduationCap className="w-5 h-5" />
          </Link>

          <h1 className="mt-4 text-[22px] sm:text-2xl font-extrabold tracking-tight text-[#111215] dark:text-white">
            Take the Leap into Smart-Perf°
          </h1>
          <p className="mt-1.5 text-xs sm:text-[13px] text-gray-500 dark:text-gray-400 leading-relaxed max-w-xs mx-auto">
            Sign in to predict exam scores, inspect grade probabilities, and track your study routine.
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70 text-red-600 dark:text-red-300 text-xs font-semibold text-left">
              {error}
            </div>
          )}

          {infoNotice && (
            <div className="mt-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300 text-xs font-semibold text-left">
              {infoNotice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-2.5 text-left">
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
                autoComplete="email"
                aria-label="Email address"
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#F4F5F7]/90 dark:bg-[#1C1F2B]/90 border border-black/[0.04] dark:border-white/[0.06] text-sm font-medium text-[#111215] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#111215]/15 dark:focus:ring-white/20 transition"
                required
              />
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                aria-label="Password"
                className="w-full pl-11 pr-11 py-3 rounded-2xl bg-[#F4F5F7]/90 dark:bg-[#1C1F2B]/90 border border-black/[0.04] dark:border-white/[0.06] text-sm font-medium text-[#111215] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#111215]/15 dark:focus:ring-white/20 transition"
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

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 mt-1 rounded-full bg-[#111215] hover:bg-[#23252C] dark:bg-white dark:hover:bg-gray-200 text-white dark:text-[#111215] font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>Sign in &amp; Predict</span>
              )}
            </button>
          </form>

          <button
            type="button"
            onClick={() =>
              setInfoNotice(
                'Password updates are available in My Profile once signed in, or you can create a new student account below.'
              )
            }
            className="mt-3 text-[11px] font-medium text-gray-400 hover:text-[#111215] dark:hover:text-gray-200 transition"
          >
            Need help signing in?
          </button>
        </div>

        {/* Lower Frosted Secondary Action Bar */}
        <div className="bg-white/65 dark:bg-[#13151C]/72 backdrop-blur-xl rounded-[20px] px-5 py-4 border border-white/75 dark:border-white/10 shadow-[0_12px_36px_-10px_rgba(0,0,0,0.06)] flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-center sm:text-left">
            <p className="text-xs font-bold text-[#111215] dark:text-white">
              New to Smart-Perf°?
            </p>
            <p className="text-[11px] text-gray-600 dark:text-gray-300">
              Try the AI live or create a student account.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleDemoAccess('/dashboard')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/95 dark:bg-[#1C1F2A] text-[#111215] dark:text-white hover:bg-white border border-black/[0.06] dark:border-white/10 text-xs font-bold shadow-sm transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              <span>Demo Guest</span>
            </button>

            <Link
              to="/register"
              state={location.state}
              className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-white/95 dark:bg-[#1C1F2A] text-[#111215] dark:text-white hover:bg-white border border-black/[0.06] dark:border-white/10 text-xs font-bold shadow-sm transition"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
