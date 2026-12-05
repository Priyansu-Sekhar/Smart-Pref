import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { storage } from '../../services/storage';
import GradeBadge from '../../components/ui/GradeBadge';
import Modal from '../../components/ui/Modal';
import {
  Search,
  Filter,
  Download,
  Trash2,
  Eye,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from 'lucide-react';

const LEVEL_BADGE_CLASSES = {
  Outstanding: 'bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300',
  Excellent: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300',
  'Very Good': 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300',
  Good: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/40 dark:text-cyan-300',
  Average: 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300',
  'Below Average': 'bg-orange-100 text-orange-800 dark:bg-orange-950/40 dark:text-orange-300',
  'At Risk': 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-300',
};

function escapeCsvCell(value) {
  let str = value === null || value === undefined ? '' : String(value);
  // Prevent CSV spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    str = `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function History() {
  const { user } = useAuth();
  const [predictions, setPredictions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [gradeFilter, setGradeFilter] = useState('ALL');
  const [sortField, setSortField] = useState('timestamp');
  const [sortDirection, setSortDirection] = useState('desc');
  const [selectedIds, setSelectedIds] = useState([]);
  const [viewItem, setViewItem] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    const syncPreds = () => {
      setPredictions(storage.getPredictions(user?.email));
    };
    syncPreds();
    window.addEventListener('smartperf:data-synced', syncPreds);
    window.addEventListener('storage', syncPreds);
    return () => {
      window.removeEventListener('smartperf:data-synced', syncPreds);
      window.removeEventListener('storage', syncPreds);
    };
  }, [user?.email]);

  // Reset pagination whenever filters/search change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, gradeFilter, sortField, sortDirection]);

  // Filter logic
  const filtered = predictions.filter((item) => {
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      String(item.predicted_score).toLowerCase().includes(q) ||
      item.performance_level?.toLowerCase().includes(q) ||
      item.predicted_grade?.toLowerCase().includes(q);

    const matchesGrade = gradeFilter === 'ALL' || item.predicted_grade === gradeFilter;
    return matchesSearch && matchesGrade;
  });

  // Sort logic
  const sorted = [...filtered].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];

    if (sortField === 'study_hours') {
      aVal = a.inputs?.study_hours || 0;
      bVal = b.inputs?.study_hours || 0;
    } else if (sortField === 'stress_level') {
      aVal = a.inputs?.stress_level || 0;
      bVal = b.inputs?.stress_level || 0;
    }

    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(sorted.length / itemsPerPage) || 1;
  const safePage = Math.min(currentPage, totalPages);
  const paginated = sorted.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this prediction record?')) {
      const updated = storage.deletePrediction(id, user?.email);
      setPredictions(updated);
      setSelectedIds((prev) => prev.filter((i) => i !== id));
      if (viewItem?.id === id) setViewItem(null);
    }
  };

  const handleBulkDelete = () => {
    if (window.confirm(`Delete ${selectedIds.length} selected records?`)) {
      const updated = storage.deletePredictions(selectedIds, user?.email);
      setPredictions(updated);
      if (viewItem && selectedIds.includes(viewItem.id)) {
        setViewItem(null);
      }
      setSelectedIds([]);
    }
  };

  const allOnPageSelected =
    paginated.length > 0 && paginated.every((item) => selectedIds.includes(item.id));

  const toggleSelectAll = () => {
    const pageIds = paginated.map((p) => p.id);
    if (allOnPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // Safe RFC 4180 CSV Export using Blob
  const exportCSV = () => {
    if (predictions.length === 0) return;
    const headers = [
      'ID',
      'Date',
      'Score',
      'Grade',
      'Performance',
      'StudyHours',
      'SleepHours',
      'Attendance',
      'Stress',
      'Extracurricular',
      'Age'
    ];
    const rows = predictions.map((p) =>
      [
        p.id,
        new Date(p.timestamp).toISOString(),
        p.predicted_score,
        p.predicted_grade,
        p.performance_level,
        p.inputs?.study_hours ?? '',
        p.inputs?.sleep_hours ?? '',
        p.inputs?.attendance_rate ?? '',
        p.inputs?.stress_level ?? '',
        p.inputs?.extracurricular === 1 ? 'Yes' : 'No',
        p.inputs?.age ?? ''
      ]
        .map(escapeCsvCell)
        .join(',')
    );

    const csvContent = [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `smart_perf_history_${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-200 dark:border-gray-800">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            Prediction History & Audit Log
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Search, filter, inspect, and export your archived machine learning inference records.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={handleBulkDelete}
              className="px-3.5 py-2 rounded-xl bg-danger-100 text-danger-600 dark:bg-red-950/40 dark:text-red-300 hover:bg-danger-200 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete ({selectedIds.length})</span>
            </button>
          )}

          <button
            type="button"
            onClick={exportCSV}
            disabled={predictions.length === 0}
            className="px-4 py-2 rounded-xl bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900 hover:opacity-90 disabled:opacity-40 text-xs font-bold flex items-center gap-1.5 shadow-sm transition"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-[#14151E] p-4 rounded-2xl border border-gray-200 dark:border-white/[0.08] shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by score, grade, or performance..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="w-4 h-4 text-gray-400" />
          <span className="text-xs font-bold text-gray-600 dark:text-gray-300">Grade:</span>
          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#1A1C24] border border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-900 dark:text-white focus:outline-none"
          >
            <option value="ALL">All Grades</option>
            <option value="O">Grade O (Outstanding)</option>
            <option value="E">Grade E (Excellent)</option>
            <option value="A">Grade A (Very Good)</option>
            <option value="B">Grade B (Good)</option>
            <option value="C">Grade C (Average)</option>
            <option value="D">Grade D (Pass)</option>
            <option value="F">Grade F (Fail)</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white dark:bg-[#14151E] border border-gray-200 dark:border-white/[0.08] rounded-3xl overflow-hidden shadow-sm">
        {paginated.length === 0 ? (
          <div className="text-center py-16 space-y-3">
            <Sparkles className="w-10 h-10 text-gray-400 mx-auto" />
            <p className="text-base font-bold text-gray-700 dark:text-gray-300">No predictions found</p>
            <p className="text-xs text-gray-400">Try modifying your search or run a new simulation in AI Predictor.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-white/[0.03] border-b border-gray-200 dark:border-white/[0.06] text-xs font-bold uppercase text-gray-500 dark:text-gray-400">
                  <th className="py-3.5 px-4 w-10">
                    <input
                      type="checkbox"
                      checked={allOnPageSelected}
                      onChange={toggleSelectAll}
                      aria-label="Select all records on page"
                      className="rounded accent-primary-500 cursor-pointer"
                    />
                  </th>
                  <th
                    className="py-3.5 px-4 cursor-pointer hover:text-gray-900 dark:hover:text-white"
                    onClick={() => handleSort('timestamp')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Date & Time</span>
                      <ArrowUpDown className="w-3.5 h-3.5" />
                    </div>
                  </th>
                  <th
                    className="py-3.5 px-4 cursor-pointer hover:text-gray-900 dark:hover:text-white"
                    onClick={() => handleSort('predicted_score')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Score</span>
                      <ArrowUpDown className="w-3.5 h-3.5" />
                    </div>
                  </th>
                  <th className="py-3.5 px-4">Grade</th>
                  <th className="py-3.5 px-4">Performance</th>
                  <th
                    className="py-3.5 px-4 cursor-pointer hover:text-gray-900 dark:hover:text-white"
                    onClick={() => handleSort('study_hours')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Study Hrs</span>
                      <ArrowUpDown className="w-3.5 h-3.5" />
                    </div>
                  </th>
                  <th
                    className="py-3.5 px-4 cursor-pointer hover:text-gray-900 dark:hover:text-white"
                    onClick={() => handleSort('stress_level')}
                  >
                    <div className="flex items-center gap-1.5">
                      <span>Stress</span>
                      <ArrowUpDown className="w-3.5 h-3.5" />
                    </div>
                  </th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-white/[0.05]">
                {paginated.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-white/[0.03] transition">
                    <td className="py-4 px-4">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(item.id)}
                        onChange={() => toggleSelect(item.id)}
                        aria-label={`Select prediction ${item.id}`}
                        className="rounded accent-primary-500 cursor-pointer"
                      />
                    </td>
                    <td className="py-4 px-4 text-xs font-mono text-gray-600 dark:text-gray-300">
                      {new Date(item.timestamp).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-gray-900 dark:text-white text-base">
                      {item.predicted_score}
                    </td>
                    <td className="py-4 px-4">
                      <GradeBadge grade={item.predicted_grade} size="sm" />
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          LEVEL_BADGE_CLASSES[item.performance_level] ||
                          'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300'
                        }`}
                      >
                        {item.performance_level}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-xs font-mono">
                      {item.inputs?.study_hours} hrs
                    </td>
                    <td className="py-4 px-4 text-xs">
                      {item.inputs?.stress_level}/10{' '}
                      {item.inputs?.stress_level >= 7 ? '😰' : item.inputs?.stress_level >= 4 ? '😐' : '😊'}
                    </td>
                    <td className="py-4 px-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setViewItem(item)}
                        className="p-1.5 rounded-lg text-gray-500 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-white/10 transition"
                        title="View Full Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 rounded-lg text-gray-500 hover:text-danger-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition"
                        title="Delete Record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        <div className="flex items-center justify-between px-6 py-4 bg-gray-50 dark:bg-white/[0.03] border-t border-gray-100 dark:border-white/[0.06] text-xs text-gray-500">
          <span>
            Showing {paginated.length} of {sorted.length} results
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safePage === 1}
              className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-white/10"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono font-bold">
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              className="p-1.5 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 hover:bg-gray-100 dark:hover:bg-white/10"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Prediction Detail Modal */}
      <Modal
        isOpen={!!viewItem}
        onClose={() => setViewItem(null)}
        title="Prediction Audit Inspection"
      >
        {viewItem && (
          <div className="space-y-5 text-sm">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-gray-50 dark:bg-white/[0.04] border border-gray-200 dark:border-white/10">
              <div>
                <p className="text-xs uppercase font-bold text-gray-400">Score & Grade</p>
                <p className="font-mono text-3xl font-extrabold text-gray-900 dark:text-white">
                  {viewItem.predicted_score} / 100
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{viewItem.performance_level}</p>
              </div>
              <GradeBadge grade={viewItem.predicted_grade} size="lg" />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Input Parameters Recorded
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs bg-gray-50 dark:bg-white/[0.04] p-3 rounded-xl border border-gray-100 dark:border-white/10">
                <div>Study Hours: <strong className="font-mono">{viewItem.inputs?.study_hours} hrs</strong></div>
                <div>Sleep Hours: <strong className="font-mono">{viewItem.inputs?.sleep_hours} hrs</strong></div>
                <div>Attendance: <strong className="font-mono">{viewItem.inputs?.attendance_rate}%</strong></div>
                <div>Stress Level: <strong className="font-mono">{viewItem.inputs?.stress_level} / 10</strong></div>
                <div>Extracurricular: <strong>{viewItem.inputs?.extracurricular === 1 ? 'Yes' : 'No'}</strong></div>
                <div>Student Age: <strong className="font-mono">{viewItem.inputs?.age || 20}</strong></div>
              </div>
            </div>

            {viewItem.advice && (
              <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/40 text-xs text-gray-700 dark:text-gray-300">
                <strong>Recommendation:</strong> {viewItem.advice}
              </div>
            )}

            <div className="text-[11px] text-gray-400 text-right">
              Timestamp: {new Date(viewItem.timestamp).toLocaleString()}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
