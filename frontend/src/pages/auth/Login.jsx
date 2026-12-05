import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  GraduationCap,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  Play,
  Pause,
} from 'lucide-react';

const STUDY_TIPS = [
  'Study +2 hrs/day lifts predicted scores by ~4.7 pts.',
  'Consistent 7.5–8.5h sleep is the #2 accuracy booster.',
  'Attendance above 85% shields against exam variance.',
  'Lower stress (≤ 4/10) unlocks top-tier O & E grades.',
];

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [infoNotice, setInfoNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Interactive pixel-art room state
  const [sceneAnimated, setSceneAnimated] = useState(true);
  const [lampWarm, setLampWarm] = useState(true);
  const [tipIndex, setTipIndex] = useState(0);
  const [sceneToast, setSceneToast] = useState('');
  const [bubbleBurst, setBubbleBurst] = useState(0);
  const [petHeartKey, setPetHeartKey] = useState(0);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const emailInputRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const { login, loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from?.pathname || '/dashboard';

  const triggerSceneToast = (msg) => {
    setSceneToast(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setSceneToast('');
    }, 3200);
  };

  const handleMouseMove = (e) => {
    if (!sceneAnimated) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: Math.round(nx * -10), y: Math.round(ny * -5) });
  };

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
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setParallax({ x: 0, y: 0 })}
      className="min-h-screen relative flex flex-col items-center justify-start pt-6 sm:pt-10 pb-52 sm:pb-64 md:pb-72 bg-white dark:bg-[#090A0D] overflow-hidden px-4 transition-colors"
    >
      {/* Living Pixel-Art Study Room Panorama (raised slightly, cropped bottom + smoky/blurry left & right edges) */}
      <div className="absolute inset-x-0 bottom-8 sm:bottom-12 md:bottom-14 flex justify-center overflow-hidden bg-gradient-to-b from-white via-[#B8CCD2]/45 to-white dark:from-[#090A0D] dark:via-[#141B22]/60 dark:to-[#090A0D]">
        <div
          className="relative w-full max-w-[1400px] aspect-[1000/268] overflow-hidden transition-transform duration-300 ease-out"
          style={{
            transform: sceneAnimated
              ? `translate3d(${parallax.x}px, ${parallax.y}px, 0)`
              : 'none',
          }}
        >
          {/* Cropped bottom (~11% clipped cleanly below floor line) */}
          <img
            src={`${import.meta.env.BASE_URL}signin_pixel_room.png`}
            alt="Interactive pixel-art study desk room"
            style={{ imageRendering: 'pixelated' }}
            className="w-full h-[112%] object-cover object-top select-none pointer-events-none dark:opacity-65"
          />

          {/* Ambient Sunbeam through Left Window */}
          <div
            className={`pointer-events-none absolute left-[10%] top-[16%] w-[20%] h-[58%] bg-gradient-to-br from-amber-100/25 via-white/10 to-transparent skew-x-12 ${
              sceneAnimated ? 'animate-pulse' : 'opacity-40'
            }`}
          />

          {/* Interactive Hotspot 1: Sticky-Note Study Board */}
          <button
            type="button"
            onClick={() => {
              const next = (tipIndex + 1) % STUDY_TIPS.length;
              setTipIndex(next);
              triggerSceneToast(`Board Tip: ${STUDY_TIPS[next]}`);
            }}
            title="Click study board for an academic insight"
            aria-label="Study board academic tip"
            className="group absolute left-[25.5%] top-[23%] w-[14.5%] h-[28%] rounded-sm hover:ring-2 hover:ring-amber-300/80 hover:bg-amber-200/10 transition cursor-pointer"
          >
            <span className="sr-only">Inspect study board tip</span>
          </button>

          {/* Interactive Hotspot 2: Monitor & Desk Lamp */}
          <button
            type="button"
            onClick={() => {
              setLampWarm((v) => !v);
              emailInputRef.current?.focus();
              triggerSceneToast('Model Online: RandomForest (R² 0.931) — Ready to sign in');
            }}
            title="Click desk monitor or lamp to focus sign-in"
            aria-label="Monitor and desk lamp"
            className="group absolute left-[41%] top-[34%] w-[13.5%] h-[26%] rounded-sm hover:ring-2 hover:ring-sky-300/80 transition cursor-pointer"
          >
            {/* Monitor glow */}
            <span
              className={`pointer-events-none absolute left-[20%] top-[18%] w-[36%] h-[40%] bg-sky-300/30 blur-sm ${
                sceneAnimated ? 'animate-pulse' : ''
              }`}
            />
            {/* Desk lamp warm glow */}
            {lampWarm && (
              <span
                className={`pointer-events-none absolute right-[8%] top-[14%] w-[32%] h-[42%] rounded-full bg-amber-300/45 blur-md ${
                  sceneAnimated ? 'animate-pulse' : ''
                }`}
              />
            )}
          </button>

          {/* Interactive Hotspot 3: Sleeping Dog under Desk */}
          <button
            type="button"
            onClick={() => {
              setPetHeartKey((k) => k + 1);
              triggerSceneToast('Study buddy says good luck on exams!');
            }}
            title="Say hi to your study buddy"
            aria-label="Study dog"
            className="absolute left-[46.5%] top-[73%] w-[6.5%] h-[16%] rounded-sm hover:bg-white/10 transition cursor-pointer"
          >
            {petHeartKey > 0 && (
              <span
                key={petHeartKey}
                className="pointer-events-none absolute -top-3 left-1/2 -translate-x-1/2 text-rose-500 text-xs font-bold animate-pixel-heart select-none"
              >
                ♥
              </span>
            )}
          </button>

          {/* Interactive Hotspot 4: Pixel Aquarium (Animated fish + rising pixel bubbles) */}
          <button
            type="button"
            onClick={() => {
              setBubbleBurst((b) => b + 1);
              triggerSceneToast('Aquarium refreshed — stay calm & keep stress ≤ 4/10');
            }}
            title="Click aquarium to spawn bubbles"
            aria-label="Interactive pixel aquarium"
            className="absolute left-[62.5%] top-[32%] w-[18%] h-[21%] overflow-hidden hover:ring-2 hover:ring-emerald-300/80 transition cursor-pointer"
          >
            {/* Pixel fish swimming */}
            <span
              className={`pointer-events-none absolute top-[38%] left-[18%] w-2.5 h-1.5 bg-amber-300 shadow-[2px_0_0_#f97316] ${
                sceneAnimated ? 'animate-pixel-fish' : ''
              }`}
            />
            {/* Continuous rising pixel bubbles */}
            <span
              className={`pointer-events-none absolute bottom-[12%] left-[22%] w-1 h-1 bg-white/85 ${
                sceneAnimated ? 'animate-pixel-bubble' : 'opacity-40'
              }`}
            />
            <span
              style={{ animationDelay: '0.9s' }}
              className={`pointer-events-none absolute bottom-[10%] left-[48%] w-1.5 h-1.5 bg-cyan-100/80 ${
                sceneAnimated ? 'animate-pixel-bubble' : 'opacity-40'
              }`}
            />
            <span
              style={{ animationDelay: '1.7s' }}
              className={`pointer-events-none absolute bottom-[14%] left-[76%] w-1 h-1 bg-white/90 ${
                sceneAnimated ? 'animate-pixel-bubble' : 'opacity-40'
              }`}
            />
            {bubbleBurst > 0 && (
              <span
                key={bubbleBurst}
                className="pointer-events-none absolute bottom-[8%] left-[36%] w-1.5 h-1.5 bg-white animate-pixel-bubble"
              />
            )}
          </button>
        </div>

        {/* Top Atmospheric White Mist Blend */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 sm:h-28 bg-gradient-to-b from-white via-white/75 to-transparent dark:from-[#090A0D] dark:via-[#090A0D]/80 dark:to-transparent" />

        {/* Left Smoky + Feathered Blur Edge */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-24 sm:w-44 md:w-60 backdrop-blur-md"
          style={{
            WebkitMaskImage: 'linear-gradient(to right, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 100%)',
            maskImage: 'linear-gradient(to right, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 100%)',
          }}
        />
        <div className="pointer-events-none absolute inset-y-0 left-0 w-28 sm:w-52 md:w-64 bg-gradient-to-r from-white via-white/75 to-transparent dark:from-[#090A0D] dark:via-[#090A0D]/80 dark:to-transparent" />
        <div
          className={`pointer-events-none absolute -left-10 bottom-0 w-44 sm:w-64 h-44 sm:h-56 rounded-full bg-white/80 dark:bg-[#090A0D]/75 blur-2xl ${
            sceneAnimated ? 'animate-smoke-left' : ''
          }`}
        />

        {/* Right Smoky + Feathered Blur Edge */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-24 sm:w-44 md:w-60 backdrop-blur-md"
          style={{
            WebkitMaskImage: 'linear-gradient(to left, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 100%)',
            maskImage: 'linear-gradient(to left, rgba(0,0,0,1) 25%, rgba(0,0,0,0) 100%)',
          }}
        />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-28 sm:w-52 md:w-64 bg-gradient-to-l from-white via-white/75 to-transparent dark:from-[#090A0D] dark:via-[#090A0D]/80 dark:to-transparent" />
        <div
          className={`pointer-events-none absolute -right-10 bottom-0 w-44 sm:w-64 h-44 sm:h-56 rounded-full bg-white/80 dark:bg-[#090A0D]/75 blur-2xl ${
            sceneAnimated ? 'animate-smoke-right' : ''
          }`}
        />

        {/* Bottom Atmospheric Mist Blend */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 sm:h-14 bg-gradient-to-t from-white via-white/75 to-transparent dark:from-[#090A0D] dark:via-[#090A0D]/80 dark:to-transparent" />
      </div>

      {/* Live Scene Feedback Pill + Motion Toggle */}
      <div className="fixed bottom-3 right-3 z-20 flex items-center gap-2">
        {sceneToast && (
          <div className="px-3 py-1.5 rounded-full bg-[#111215]/85 dark:bg-white/90 text-white dark:text-[#111215] text-[11px] font-semibold backdrop-blur-md shadow-md animate-fadeIn">
            {sceneToast}
          </div>
        )}
        <button
          type="button"
          onClick={() => setSceneAnimated((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 dark:bg-[#13151C]/80 backdrop-blur-md border border-black/[0.06] dark:border-white/10 text-[11px] font-semibold text-gray-700 dark:text-gray-200 shadow-sm hover:bg-white dark:hover:bg-[#1C1F2B] transition"
          title="Toggle live room animation"
        >
          {sceneAnimated ? (
            <>
              <Pause className="w-3 h-3 text-emerald-500" />
              <span>Live Scene</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3 text-gray-400" />
              <span>Paused</span>
            </>
          )}
        </button>
      </div>

      {/* Centered Stacked Glassmorphic Cards */}
      <div className="relative z-10 w-full max-w-[460px] space-y-3">
        {/* Upper Primary Sign-In Card */}
        <div className="bg-white/92 dark:bg-[#13151C]/90 backdrop-blur-xl rounded-[24px] px-6 py-7 sm:px-8 sm:py-8 shadow-[0_20px_50px_-14px_rgba(0,0,0,0.08)] border border-white/80 dark:border-white/10 text-center">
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
                ref={emailInputRef}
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
