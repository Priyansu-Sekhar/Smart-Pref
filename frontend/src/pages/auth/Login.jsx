import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { GraduationCap, Mail, Lock, Eye, EyeOff, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';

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

  const handleDemoAccess = () => {
    loginAsDemo();
    navigate(redirectTarget, { replace: true });
  };

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-primary-900 transition-colors">
      {/* Left Brand Panel (Desktop only) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary-950 via-primary-900 to-primary-800 text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-primary-500/20 rounded-full blur-3xl pointer-events-none" />

        <div>
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-primary-600 flex items-center justify-center text-white shadow-md">
              <GraduationCap className="w-6 h-6" />
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-white">
              Smart-Perf° <span className="text-primary-300 text-xs px-1.5 py-0.5 rounded-md bg-primary-800 font-bold">AI</span>
            </span>
          </Link>

          <div className="mt-20 space-y-4 max-w-md">
            <h2 className="text-4xl font-extrabold leading-tight">
              Know your performance before exams.
            </h2>
            <p className="text-gray-300 text-sm leading-relaxed">
              Sign in with your registered student account to run Random Forest predictions, inspect historical trajectories, and manage your academic profile.
            </p>
          </div>
        </div>

        <div className="space-y-3 text-sm text-gray-300">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-accent-400" />
            <span>Trained RandomForestRegressor (R² = 0.931)</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-accent-400" />
            <span>Authenticated student sessions with salted hashing</span>
          </div>
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-accent-400" />
            <span>Export printable PDF & CSV academic audits</span>
          </div>
        </div>

        <div className="text-xs text-gray-400">
          © {new Date().getFullYear()} Smart-Perf° AI. All rights reserved.
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md space-y-7 bg-white dark:bg-primary-800/90 border border-gray-200 dark:border-gray-700/60 rounded-3xl p-8 sm:p-10 shadow-xl">
          <div className="text-center lg:text-left space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white">
              Sign in to Smart-Perf°
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Enter your registered email and password, or register a new account below.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-danger-100 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-danger-600 dark:text-red-300 text-xs font-semibold">
              {error}
            </div>
          )}

          {infoNotice && (
            <div className="p-3.5 rounded-xl bg-accent-100 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-accent-600 dark:text-emerald-300 text-xs font-semibold">
              {infoNotice}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@university.edu"
                  autoComplete="email"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-primary-900/60 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setInfoNotice('Password changes can be performed from My Profile while signed in, or create a new account via Register.')}
                  className="text-xs text-primary-500 hover:underline"
                >
                  Need help?
                </button>
              </div>
              <div className="relative">
                <Lock className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full pl-11 pr-11 py-3 rounded-xl bg-gray-50 dark:bg-primary-900/60 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-bold text-sm shadow-lg shadow-primary-500/25 transition flex items-center justify-center gap-2 hover:translate-y-[-1px] disabled:opacity-70"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleDemoAccess}
              className="w-full py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-primary-700/40 font-semibold text-xs transition flex items-center justify-center gap-2"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              <span>Explore as Demo Guest (Optional)</span>
            </button>
          </form>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-gray-200 dark:border-gray-700 w-full" />
            <span className="bg-white dark:bg-primary-800 px-3 text-xs text-gray-400 uppercase font-semibold">
              or
            </span>
          </div>

          <p className="text-center text-sm text-gray-600 dark:text-gray-400">
            New student?{' '}
            <Link to="/register" state={location.state} className="font-bold text-primary-500 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
