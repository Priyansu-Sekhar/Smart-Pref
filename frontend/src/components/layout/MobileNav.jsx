import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Sparkles, BookOpen, History, BarChart3, User } from 'lucide-react';

export default function MobileNav() {
  const items = [
    { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
    { to: '/predict', label: 'Predict', icon: Sparkles },
    { to: '/courses', label: 'Courses', icon: BookOpen },
    { to: '/history', label: 'History', icon: History },
    { to: '/analytics', label: 'Stats', icon: BarChart3 },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#101117]/95 backdrop-blur-md border-t border-gray-200 dark:border-white/10 px-1 py-1.5 shadow-lg">
      <div className="flex justify-around items-center">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center py-1 px-2 rounded-xl text-[10px] font-semibold transition-all ${
                  isActive
                    ? 'text-[#111215] dark:text-white font-bold scale-105'
                    : 'text-gray-400 dark:text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
                }`
              }
            >
              <Icon className="w-4 h-4 mb-0.5" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
