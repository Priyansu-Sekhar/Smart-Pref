import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';

export default function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-[#EFF1F5] dark:bg-[#07080B] p-0 sm:p-4 lg:p-6 transition-colors duration-200 flex flex-col justify-center">
      {/* Framed Rounded Window */}
      <div className="w-full max-w-[1440px] mx-auto min-h-screen sm:min-h-[92vh] bg-white dark:bg-[#101117] sm:rounded-[28px] lg:rounded-[36px] shadow-[0_10px_35px_-10px_rgba(0,0,0,0.06)] border-0 sm:border border-gray-200/80 dark:border-white/[0.06] overflow-hidden flex flex-col">
        <div className="flex-1 flex overflow-hidden">
          {/* Desktop Sidebar (hidden on mobile; MobileNav handles small screens) */}
          <Sidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />

          {/* Right Area (Navbar + Main Page Content) */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-white dark:bg-[#101117]">
            <Navbar />

            <main className="flex-1 overflow-y-auto p-4 sm:p-7 lg:p-8 pb-24 lg:pb-8 bg-white dark:bg-[#101117]">
              <Outlet />
            </main>
          </div>
        </div>
      </div>

      {/* Responsive Bottom Nav on Mobile */}
      <MobileNav />
    </div>
  );
}
