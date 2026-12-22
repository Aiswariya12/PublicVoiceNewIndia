import React from 'react';
import { ArrowUpDown, X } from 'lucide-react';

const STATUS_OPTIONS = [
  { id: 'ALL', label: 'All' },
  { id: 'PENDING', label: 'Pending' },
  { id: 'VERIFIED', label: 'Verified' },
  { id: 'IN_PROGRESS', label: 'In Progress' },
  { id: 'RESOLVED', label: 'Resolved' },
  { id: 'REJECTED', label: 'Closed' },
];

export function IssueFilterBar({
  selectedStatus,
  setSelectedStatus,
  selectedCategory,
  setSelectedCategory,
  selectedSource,
  setSelectedSource,
  sortOrder,
  setSortOrder,
  totalCount,
  filteredCount,
}) {
  const hasActiveFilters = selectedStatus !== 'ALL' || selectedCategory !== '' || selectedSource !== 'ALL';

  const resetFilters = () => {
    setSelectedStatus('ALL');
    setSelectedCategory('');
    setSelectedSource('ALL');
  };

  return (
    <div className="chrome-panel rounded-2xl p-3 sm:px-4 sm:py-3">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        {/* Status Scrollable Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 xl:pb-0 scrollbar-none">
          {STATUS_OPTIONS.map((status) => {
            const isSelected = selectedStatus === status.id;
            return (
              <button
                key={status.id}
                type="button"
                onClick={() => setSelectedStatus(status.id)}
                className={`shrink-0 h-8 px-3 rounded-lg text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900 text-white dark:bg-blue-600 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {status.label}
              </button>
            );
          })}
        </div>

        {/* Secondary Filter Controls */}
        <div className="flex items-center flex-wrap sm:flex-nowrap gap-2 justify-between xl:justify-end">
          <select
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value)}
            className="h-8 px-2.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <option value="ALL">All Outcomes</option>
            <option value="GOVERNMENT_RESOLVED">Govt Action</option>
            <option value="COMMUNITY_RESOLVED">Community Drives</option>
            <option value="PENDING">Pending Fix</option>
          </select>

          <button
            type="button"
            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
            className="chrome-btn-metal h-8 inline-flex items-center gap-1.5 px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer"
            title="Toggle sort direction"
          >
            <ArrowUpDown className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>{sortOrder === 'desc' ? 'Newest' : 'Oldest'}</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="h-8 inline-flex items-center gap-1 px-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-300 text-xs font-bold hover:bg-rose-100 dark:hover:bg-rose-900/50 border border-rose-200 dark:border-rose-800 whitespace-nowrap cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Reset</span>
            </button>
          )}

          <div className="num text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400 px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800/80 whitespace-nowrap">
            {filteredCount}/{totalCount}
          </div>
        </div>
      </div>
    </div>
  );
}
