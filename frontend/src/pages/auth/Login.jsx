import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import EditorialAuthLayout from '../../components/auth/EditorialAuthLayout';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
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

  const inputClass =
    'w-full pl-11 pr-4 py-3 rounded-2xl bg-[#F4F4F4] dark:bg-[#1F2230] border border-black/[0.04] dark:border-white/[0.06] text-sm font-medium text-[#111215] dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#16A34A]/35 transition';

  return (
    <EditorialAuthLayout
      actionTo="/register"
      actionState={location.state}
      actionTitle="Create Account"
    >
      <h1 className="text-[22px] sm:text-2xl font-extrabold leading-tight tracking-tight text-[#111215] dark:text-white">
        Let&apos;s
        <br />
        Start Learning
      </h1>
      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
        Please sign in to continue predicting scores
      </p>

      {error && (
        <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800/70 text-red-600 dark:text-red-300 text-xs font-semibold">
          {error}
        </div>
      )}

      {infoNotice && (
        <div className="mt-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
          {infoNotice}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-2.5">
        <div className="relative">
          <Mail className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your Email"
            autoComplete="email"
            aria-label="Email address"
            className={inputClass}
            required
          />
        </div>

        <div className="relative">
          <Lock className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your Password"
            autoComplete="current-password"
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

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 mt-1 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-sm shadow-sm shadow-[#16A34A]/25 transition flex items-center justify-center gap-2 disabled:opacity-70"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-4 text-center">
        <button
          type="button"
          onClick={() =>
            setInfoNotice(
              'Password updates are available in My Profile once signed in, or create a new student account below.'
            )
          }
          className="text-[11px] font-medium text-gray-400 hover:text-[#111215] dark:hover:text-gray-200 transition"
        >
          Need help signing in?
        </button>
      </div>

      <p className="mt-3 text-center text-xs text-gray-400 dark:text-gray-500">
        Don&apos;t Have An Account?{' '}
        <Link
          to="/register"
          state={location.state}
          className="font-bold text-[#111215] dark:text-white hover:text-[#16A34A] dark:hover:text-[#16A34A] transition"
        >
          Sign Up
        </Link>
      </p>
    </EditorialAuthLayout>
  );
}
