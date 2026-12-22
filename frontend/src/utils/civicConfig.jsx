/* oxlint-disable react/only-export-components */
import React from 'react';
import { ShieldCheck, CheckCircle2, Clock, Wrench, XCircle, Users2, Building2 } from 'lucide-react';

export const CATEGORY_STYLES = {
  ROAD: {
    label: 'Roads & Potholes',
    emoji: '🛣️',
    gradient: 'from-amber-500/12 via-orange-500/8 to-amber-600/18',
    tagBg: 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-700/50',
    bar: 'bg-amber-500',
  },
  WATER: {
    label: 'Water Supply',
    emoji: '💧',
    gradient: 'from-blue-500/12 via-sky-500/8 to-cyan-600/18',
    tagBg: 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-300 dark:border-blue-700/50',
    bar: 'bg-blue-500',
  },
  GARBAGE: {
    label: 'Waste & Sanitation',
    emoji: '🗑️',
    gradient: 'from-emerald-500/12 via-teal-500/8 to-emerald-600/18',
    tagBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700/50',
    bar: 'bg-emerald-500',
  },
  STREETLIGHT: {
    label: 'Street Lighting',
    emoji: '💡',
    gradient: 'from-yellow-500/12 via-amber-500/8 to-yellow-600/18',
    tagBg: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/60 dark:text-yellow-300 border-yellow-300 dark:border-yellow-700/50',
    bar: 'bg-yellow-500',
  },
  DRAINAGE: {
    label: 'Drainage & Sewer',
    emoji: '🚰',
    gradient: 'from-cyan-500/12 via-teal-500/8 to-slate-600/18',
    tagBg: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300 border-cyan-300 dark:border-cyan-700/50',
    bar: 'bg-cyan-500',
  },
  SCHOOL_SAFETY: {
    label: 'School Building Safety',
    emoji: '🏫',
    gradient: 'from-rose-500/12 via-orange-500/8 to-red-600/18',
    tagBg: 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300 border-rose-300 dark:border-rose-700/50',
    bar: 'bg-rose-500',
  },
  OTHER: {
    label: 'Civic Infrastructure',
    emoji: '🏛️',
    gradient: 'from-purple-500/12 via-indigo-500/8 to-purple-600/18',
    tagBg: 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-300 dark:border-purple-700/50',
    bar: 'bg-purple-500',
  },
};

export const STATUS_CONFIG = {
  PENDING: { label: 'Pending Review', color: 'bg-amber-500 text-white', icon: Clock, badgeSoft: 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300' },
  VERIFIED: { label: 'Verified', color: 'bg-sky-500 text-white', icon: ShieldCheck, badgeSoft: 'bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300' },
  IN_PROGRESS: { label: 'In Progress', color: 'bg-indigo-600 text-white', icon: Wrench, badgeSoft: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300' },
  RESOLVED: { label: 'Resolved', color: 'bg-emerald-600 text-white', icon: CheckCircle2, badgeSoft: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300' },
  REJECTED: { label: 'Closed', color: 'bg-rose-500 text-white', icon: XCircle, badgeSoft: 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300' },
};

export const PRIORITY_STYLES = {
  CRITICAL: 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-300 dark:border-rose-700',
  HIGH: 'bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300 border-orange-300 dark:border-orange-700',
  MEDIUM: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300 dark:border-amber-700',
  LOW: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border-slate-300 dark:border-slate-700',
};

export function formatTimeAgo(dateStr) {
  if (!dateStr) return 'Recently';
  const d = new Date(dateStr);
  const now = new Date();
  const diffSec = Math.floor((now - d) / 1000);
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 30) return `${diffDays}d ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function ResolutionBadge({ source, compact = false }) {
  if (!source || source === 'PENDING') return null;
  const isGovt = source === 'GOVERNMENT_RESOLVED';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-bold border ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
      } ${
        isGovt
          ? 'bg-blue-600 text-white border-blue-500'
          : 'bg-emerald-600 text-white border-emerald-500'
      }`}
    >
      {isGovt ? <Building2 className="w-3 h-3" /> : <Users2 className="w-3 h-3" />}
      <span>{isGovt ? 'Govt Resolved' : 'Community Resolved'}</span>
    </span>
  );
}
