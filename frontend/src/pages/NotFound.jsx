import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-primary-900 p-6 text-center">
      <div className="max-w-md space-y-6">
        <div className="text-8xl font-black font-mono text-primary-500 tracking-widest">
          404
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">
          Page Not Found
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
          The page you are looking for doesn't exist or has been moved to another location.
        </p>
        <div>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary-500 hover:bg-primary-600 text-white font-bold text-sm shadow-md shadow-primary-500/20 transition"
          >
            <Home className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
