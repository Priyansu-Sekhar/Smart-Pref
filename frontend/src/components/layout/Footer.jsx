import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Heart, Github, Linkedin, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white dark:bg-primary-950 border-t border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        <div className="col-span-1 md:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-9 h-9 rounded-xl bg-primary-600 flex items-center justify-center text-white">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-xl text-gray-900 dark:text-white tracking-tight">
              Smart-Perf° AI
            </span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm leading-relaxed mb-4">
            A machine learning academic forecasting platform empowering students and educators with real-time scoring, early intervention indicators, and personalized insights.
          </p>
          <div className="flex items-center gap-3">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="p-2 rounded-lg bg-gray-100 dark:bg-primary-800 hover:text-primary-500 transition">
              <Github className="w-4 h-4" />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="p-2 rounded-lg bg-gray-100 dark:bg-primary-800 hover:text-primary-500 transition">
              <Linkedin className="w-4 h-4" />
            </a>
            <a href="mailto:support@smart-perf.edu" className="p-2 rounded-lg bg-gray-100 dark:bg-primary-800 hover:text-primary-500 transition">
              <Mail className="w-4 h-4" />
            </a>
          </div>
        </div>

        <div>
          <h4 className="font-bold text-gray-900 dark:text-white text-sm uppercase tracking-wider mb-3">Platform</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/predict" className="hover:text-primary-500 transition">AI Performance Predictor</Link></li>
            <li><Link to="/dashboard" className="hover:text-primary-500 transition">Student Dashboard</Link></li>
            <li><Link to="/analytics" className="hover:text-primary-500 transition">Deep Analytics</Link></li>
            <li><Link to="/history" className="hover:text-primary-500 transition">Historical Logs</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-gray-900 dark:text-white text-sm uppercase tracking-wider mb-3">Model Specs</h4>
          <ul className="space-y-2 text-sm">
            <li><span className="text-accent-500 font-semibold">Engine:</span> RandomForest (R² = 0.931)</li>
            <li><span className="text-primary-500 font-semibold">Features:</span> 7 Academic Inputs</li>
            <li><span className="text-warning-500 font-semibold">Trained on:</span> 1,000 Students</li>
            <li><span className="text-gray-400">FastAPI backend + Vite React</span></li>
          </ul>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-6 border-t border-gray-100 dark:border-gray-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
        <p>© {new Date().getFullYear()} Smart-Perf° AI. All rights reserved.</p>
        <p className="flex items-center gap-1 mt-2 sm:mt-0">
          Built with <Heart className="w-3.5 h-3.5 text-danger-500 fill-current" /> using Machine Learning & React.
        </p>
      </div>
    </footer>
  );
}
