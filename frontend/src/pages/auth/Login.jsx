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
  Activity,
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
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#ECEBE8] dark:bg-[#090A0D] p-4 sm:p-8 transition-colors">
      {/* Centered Minimal Split Card */}
      <div className="w-full max-w-[960px] bg-white dark:bg-[#131419] rounded-[28px] p-3 sm:p-4 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.08)] border border-black/[0.04] dark:border-white/[0.06] grid grid-cols-1 md:grid-cols-12">
        {/* Left Illustration Panel */}
        <div className="md:col-span-5 bg-[#F2EFE9] dark:bg-[#1B1D26] rounded-[20px] p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden min-h-[260px] sm:min-h-[320px] md:min-h-[540px]">
          <Link
            to="/"
            className="inline-flex items-center gap-2 self-start z-10 group"
            aria-label="Back to Smart-Perf Home"
          >
            <div className="w-8 h-8 rounded-lg bg-[#1E6BFF]/10 text-[#1E6BFF] flex items-center justify-center group-hover:scale-105 transition">
              <GraduationCap className="w-4 h-4" />
            </div>
            <span className="text-sm font-extrabold tracking-tight text-[#111215] dark:text-white">
              Smart-Perf°
            </span>
          </Link>

          <div className="flex-1 flex items-center justify-center py-4">
            <img
              src={`${import.meta.env.BASE_URL}signin_3d_machine.jpg`}
              alt="Smart-Perf AI academic prediction engine"
              className="w-full max-w-[290px] sm:max-w-[320px] md:max-w-full object-contain select-none mix-blend-multiply dark:mix-blend-normal dark:rounded-2xl"
            />
          </div>

          <div className="flex items-center justify-between text-[11px] font-medium text-gray-500 dark:text-gray-400 z-10">
            <span>Student Performance AI</span>
            <span className="font-mono text-[#1E6BFF] dark:text-blue-400 font-semibold">
              R² 0.931
            </span>
          </div>
        </div>

        {/* Right Sign-In Form Panel */}
        <div className="md:col-span-7 flex flex-col justify-between p-5 sm:p-8 md:p-10">
          {/* Top-Right Sign Up Prompt */}
          <div className="flex justify-end items-center text-xs text-gray-400 dark:text-gray-500">
            <span>Don&apos;t have an account?</span>
            <Link
              to="/register"
              state={location.state}
              className="ml-1.5 font-bold text-[#111215] dark:text-white hover:text-[#1E6BFF] dark:hover:text-blue-400 transition"
            >
              Sign up
            </Link>
          </div>

          {/* Centered Form Column */}
          <div className="w-full max-w-[340px] mx-auto my-auto py-6 sm:py-8 space-y-6">
            <div>
              <h1 className="text-[32px] leading-tight font-extrabold tracking-tight text-[#111215] dark:text-white">
                Sign in
              </h1>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/70 text-red-600 dark:text-red-300 text-xs font-semibold">
                {error}
              </div>
            )}

            {infoNotice && (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                {infoNotice}
              </div>
            )}

            {/* Quick Access Options */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                Sign in with quick access
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleDemoAccess('/dashboard')}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white dark:bg-[#1A1C24] border border-gray-200 dark:border-white/10 text-xs font-bold text-[#111215] dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-[#222530] transition shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#1E6BFF]" />
                  <span>Demo Student</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDemoAccess('/predict')}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white dark:bg-[#1A1C24] border border-gray-200 dark:border-white/10 text-xs font-bold text-[#111215] dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-[#222530] transition shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                >
                  <Activity className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Live Predictor</span>
                </button>
              </div>
            </div>

            <div className="border-t border-gray-100 dark:border-white/[0.06]" />

            {/* Email & Password Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                Or continue with email address
              </p>

              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@university.edu"
                  autoComplete="email"
                  aria-label="Email address"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F4F3F0] dark:bg-[#1C1E27] border border-transparent focus:border-[#1E6BFF]/40 text-sm font-medium text-[#111215] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1E6BFF]/25 transition"
                  required
                />
              </div>

              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  autoComplete="current-password"
                  aria-label="Password"
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#F4F3F0] dark:bg-[#1C1E27] border border-transparent focus:border-[#1E6BFF]/40 text-sm font-medium text-[#111215] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#1E6BFF]/25 transition"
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

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 mt-1 rounded-full bg-[#1E6BFF] hover:bg-[#1557D6] text-white font-semibold text-sm shadow-sm shadow-[#1E6BFF]/25 transition flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <span>Start predicting</span>
                )}
              </button>
            </form>

            <div className="text-center">
              <button
                type="button"
                onClick={() =>
                  setInfoNotice(
                    'Password updates are available in My Profile once signed in, or you can create a new student account via Sign up.'
                  )
                }
                className="text-[11px] font-medium text-gray-400 hover:text-[#111215] dark:hover:text-gray-200 transition"
              >
                Need help signing in?
              </button>
            </div>
          </div>

          <div className="hidden md:flex justify-center items-center gap-1.5 pt-2">
            <span className="w-2 h-2 rounded-full bg-[#EF4444]/80" />
            <span className="w-2 h-2 rounded-full bg-[#1E6BFF]" />
            <span className="w-2 h-2 rounded-full bg-[#10B981]/85" />
            <span className="w-2 h-2 rounded-full bg-[#8B5CF6]/85" />
          </div>
        </div>
      </div>
    </div>
  );
}
