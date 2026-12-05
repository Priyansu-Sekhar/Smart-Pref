import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Modal from '../ui/Modal';
import {
  LayoutGrid,
  Sparkles,
  CalendarDays,
  BarChart3,
  BookOpen,
  User,
  HelpCircle,
  LogOut,
  GraduationCap,
  Smartphone,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export default function Sidebar({ collapsed, setCollapsed }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [helpOpen, setHelpOpen] = useState(false);
  const [mobileModalOpen, setMobileModalOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const menuItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
    { to: '/predict', label: 'AI Predictor', icon: Sparkles, badge: 'ML' },
    { to: '/courses', label: 'Courses', icon: BookOpen },
    { to: '/history', label: 'Audit History', icon: CalendarDays },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/profile', label: 'My Profile', icon: User },
  ];

  return (
    <>
      <aside
        className={`hidden lg:flex shrink-0 flex-col justify-between py-6 px-3.5 bg-[#FAFBFC] dark:bg-[#0D0E12] border-r border-gray-150 dark:border-white/[0.06] select-none transition-all duration-200 ${
          collapsed ? 'w-20' : 'w-60'
        }`}
      >
        <div className="space-y-7">
          {/* Logo + Collapse Toggle */}
          <div className="px-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-[#111215] dark:bg-white text-white dark:text-[#111215] flex items-center justify-center shadow-sm shrink-0 transition-colors">
                <GraduationCap className="w-4 h-4" />
              </div>
              {!collapsed && (
                <span className="font-extrabold text-base tracking-tight text-[#111215] dark:text-white font-sans whitespace-nowrap">
                  Smart-Perf<span className="text-gray-400 dark:text-gray-500 font-serif">°</span>
                </span>
              )}
            </div>

            {setCollapsed && (
              <button
                type="button"
                onClick={() => setCollapsed(!collapsed)}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 transition"
              >
                {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
            )}
          </div>

          {/* MENU SECTION */}
          <div className="space-y-1.5">
            {!collapsed && (
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                ACADEMIC MENU
              </p>
            )}
            <div className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `flex items-center ${collapsed ? 'justify-center px-2' : 'justify-between px-3.5'} py-2.5 rounded-2xl text-xs font-semibold transition-all duration-150 ${
                        isActive
                          ? 'bg-[#111215] text-white shadow-sm dark:bg-white dark:text-[#111215]'
                          : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5'
                      }`
                    }
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0" />
                      {!collapsed && <span>{item.label}</span>}
                    </div>
                    {!collapsed && item.badge && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-white/20 dark:bg-black/10 text-current">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>

          {/* GENERAL SECTION */}
          <div className="space-y-1.5">
            {!collapsed && (
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
                PREFERENCES
              </p>
            )}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setHelpOpen(true)}
                title={collapsed ? 'Support & FAQs' : undefined}
                className={`w-full flex items-center ${collapsed ? 'justify-center px-2' : 'gap-3 px-3.5'} py-2.5 rounded-2xl text-xs font-semibold text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 transition`}
              >
                <HelpCircle className="w-4 h-4 shrink-0" />
                {!collapsed && <span>Support & FAQs</span>}
              </button>

              <button
                type="button"
                onClick={handleLogout}
                title={collapsed ? 'Logout' : undefined}
                className={`w-full flex items-center ${collapsed ? 'justify-center px-2' : 'gap-3 px-3.5'} py-2.5 rounded-2xl text-xs font-semibold text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition`}
              >
                <LogOut className="w-4 h-4 shrink-0" />
                {!collapsed && <span>Logout</span>}
              </button>
            </div>
          </div>
        </div>

        {/* BOTTOM PROMO CARD */}
        {!collapsed && (
          <div className="mt-6 p-4 rounded-3xl bg-[#111215] dark:bg-[#181922] text-white border border-white/5 dark:border-white/10 relative overflow-hidden shadow-md">
            <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:12px_12px]" />

            <div className="relative z-10 space-y-2">
              <div className="w-7 h-7 rounded-xl bg-white/10 dark:bg-white/15 flex items-center justify-center text-white">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <h5 className="font-bold text-xs text-white leading-snug">
                  Smart-Perf Mobile
                </h5>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  Sync daily habits & attendance
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileModalOpen(true)}
                className="w-full py-2 rounded-xl bg-white/10 hover:bg-white/15 dark:bg-white dark:text-[#111215] dark:hover:bg-gray-100 text-white font-bold text-[11px] shadow-sm transition"
              >
                View Companion Info
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* Support & FAQs Modal */}
      <Modal isOpen={helpOpen} onClose={() => setHelpOpen(false)} title="Support & Model FAQs">
        <div className="space-y-4 text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
          <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-white/[0.04] border border-gray-150 dark:border-white/10">
            <p className="font-bold text-[#111215] dark:text-white mb-1">How are scores predicted?</p>
            <p>
              Smart-Perf uses a trained 100-tree <span className="font-mono">RandomForestRegressor</span> (R² = 0.931) across 7 student habit inputs, falling back seamlessly to an aligned surrogate model if offline.
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-white/[0.04] border border-gray-150 dark:border-white/10">
            <p className="font-bold text-[#111215] dark:text-white mb-1">How is the 7-grade scale defined?</p>
            <p>
              Scores map across O (90–100), E (80–89), A (70–79), B (60–69), C (50–59), D (40–49), and F (&lt;40), with probabilities computed from the Random Forest ensemble variance.
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-white/[0.04] border border-gray-150 dark:border-white/10">
            <p className="font-bold text-[#111215] dark:text-white mb-1">Where is my data stored?</p>
            <p>
              Prediction audit records are stored locally in your browser via <span className="font-mono">localStorage</span> and can be exported as CSV or cleared anytime from your Profile.
            </p>
          </div>
        </div>
      </Modal>

      {/* Mobile Companion Modal */}
      <Modal isOpen={mobileModalOpen} onClose={() => setMobileModalOpen(false)} title="Smart-Perf° Mobile Companion">
        <div className="space-y-3 text-xs text-gray-600 dark:text-gray-300">
          <p>
            Smart-Perf° web already ships as a responsive mobile-ready interface. Add this site to your phone home screen via your browser menu to track study hours and run predictions on the go.
          </p>
          <p className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
            Native iOS & Android sync builds are scheduled for the next milestone.
          </p>
        </div>
      </Modal>
    </>
  );
}
