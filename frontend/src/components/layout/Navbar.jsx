import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { checkApiHealth } from '../../services/api';
import { storage } from '../../services/storage';
import { resolveAvatarSrc } from '../../utils/avatars';
import { Mail, Bell, Moon, Sun, CheckCircle2, LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, session, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [apiOnline, setApiOnline] = useState(null);
  const [activePopover, setActivePopover] = useState(null);
  const [avatarError, setAvatarError] = useState(false);
  const [bentoAvatar, setBentoAvatar] = useState(() => storage.getProfileBento(user?.email));

  useEffect(() => {
    const syncAvatar = () => {
      setBentoAvatar(storage.getProfileBento(user?.email));
      setAvatarError(false);
    };
    syncAvatar();
    window.addEventListener('smartperf:profile-bento-updated', syncAvatar);
    window.addEventListener('storage', syncAvatar);
    return () => {
      window.removeEventListener('smartperf:profile-bento-updated', syncAvatar);
      window.removeEventListener('storage', syncAvatar);
    };
  }, [user?.email]);

  useEffect(() => {
    let active = true;
    checkApiHealth().then((ok) => {
      if (active) setApiOnline(ok);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const currentTermLabel = `${new Date().getFullYear()} Academic Term`;
  const initials = (user?.name || 'ST')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="relative z-30 px-4 sm:px-8 py-4 flex items-center justify-between border-b border-gray-150 dark:border-white/[0.06] bg-white dark:bg-[#101117]">
      {/* Left Academic & Backend Status Indicator */}
      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 font-medium">
        <span
          className={`w-2 h-2 rounded-full ${
            apiOnline === false ? 'bg-amber-500' : 'bg-emerald-500 animate-pulse'
          }`}
        />
        <span className="font-semibold text-gray-700 dark:text-gray-200">{currentTermLabel}</span>
        <span className="hidden sm:inline text-gray-300 dark:text-gray-600">·</span>
        <span className="hidden sm:inline text-gray-400 dark:text-gray-500">
          {apiOnline === true
            ? 'FastAPI ML Connected'
            : apiOnline === false
              ? 'Client Surrogate Active'
              : 'Checking ML Engine...'}
        </span>
        {session?.isDemo && (
          <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
            Demo Mode
          </span>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-2.5 relative">
        <button
          type="button"
          onClick={toggleTheme}
          className="w-9 h-9 rounded-full bg-[#F7F8FA] dark:bg-[#171821] text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white flex items-center justify-center transition"
          aria-label="Toggle Theme"
        >
          {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => setActivePopover(activePopover === 'messages' ? null : 'messages')}
          className="w-9 h-9 rounded-full bg-[#F7F8FA] dark:bg-[#171821] text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white flex items-center justify-center transition"
          aria-label="Messages"
        >
          <Mail className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setActivePopover(activePopover === 'notifications' ? null : 'notifications')}
          className="relative w-9 h-9 rounded-full bg-[#F7F8FA] dark:bg-[#171821] text-gray-500 hover:text-black dark:text-gray-400 dark:hover:text-white flex items-center justify-center transition"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-emerald-500" />
        </button>

        {/* Student Profile Link */}
        <Link to="/profile" className="flex items-center gap-2.5 pl-1 group">
          {bentoAvatar?.avatarMode !== 'initials' && !avatarError ? (
            <img
              src={resolveAvatarSrc(bentoAvatar?.avatarUrl)}
              alt={user?.name || 'Student Avatar'}
              onError={() => setAvatarError(true)}
              className={`w-9 h-9 rounded-full object-cover object-top border-2 border-white dark:border-gray-800 shadow-sm group-hover:scale-105 transition ${
                bentoAvatar?.grayscalePortrait ? 'grayscale-[25%] group-hover:grayscale-0' : ''
              }`}
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-[#111215] dark:bg-white text-white dark:text-[#111215] text-xs font-extrabold flex items-center justify-center shadow-sm">
              {initials}
            </div>
          )}
          <div className="hidden md:block text-left">
            <p className="text-xs font-bold text-[#111215] dark:text-white leading-tight group-hover:underline">
              {user?.name || 'Student'}
            </p>
            <p className="text-[11px] text-gray-400 leading-tight">
              {user?.email || ''}
            </p>
          </div>
        </Link>

        {/* Always-accessible Logout button (desktop + mobile) */}
        <button
          type="button"
          onClick={handleLogout}
          title="Sign Out"
          aria-label="Sign Out"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-red-50 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-950/50 text-red-600 dark:text-red-400 text-xs font-bold transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Logout</span>
        </button>

        {/* Popover */}
        {activePopover && (
          <div className="absolute right-0 top-12 w-72 p-4 rounded-2xl bg-white dark:bg-[#181922] border border-gray-200 dark:border-white/10 shadow-xl z-50 animate-fadeIn space-y-2.5">
            <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-white/10">
              <span className="text-xs font-bold text-[#111215] dark:text-white">
                {activePopover === 'messages' ? 'Advisor Messages' : 'System Alerts'}
              </span>
              <button
                type="button"
                onClick={() => setActivePopover(null)}
                className="text-[10px] font-semibold text-gray-400 hover:text-gray-900 dark:hover:text-white"
              >
                Close
              </button>
            </div>
            {activePopover === 'messages' ? (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                No unread advisor messages. Run a new simulation in AI Predictor to generate fresh study recommendations.
              </p>
            ) : (
              <div className="space-y-2 text-xs">
                <div className="flex items-start gap-2 text-gray-600 dark:text-gray-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    {apiOnline
                      ? 'FastAPI RandomForest & SQLite Auth backend is connected on port 8000.'
                      : 'Running with local account registry & surrogate ML model.'}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
