/* oxlint-disable react/only-export-components */
import React from 'react';
import { ShieldCheck, CheckCircle2, Clock, Wrench, XCircle, Users2, Building2 } from 'lucide-react';

export const CATEGORY_STYLES = {
  ROAD: {
    label: 'Roads & Potholes',
    shortLabel: 'Roads',
    emoji: '🛣️',
    gradient: 'from-slate-500/8 via-amber-500/6 to-slate-500/10',
    tagBg: 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-200 border-amber-200/90 dark:border-amber-800/70',
    bar: 'bg-amber-500',
  },
  WATER: {
    label: 'Water Supply',
    shortLabel: 'Water',
    emoji: '💧',
    gradient: 'from-blue-500/8 via-sky-500/6 to-slate-500/10',
    tagBg: 'bg-sky-50 text-sky-800 dark:bg-sky-950/50 dark:text-sky-200 border-sky-200/90 dark:border-sky-800/70',
    bar: 'bg-sky-500',
  },
  GARBAGE: {
    label: 'Waste & Sanitation',
    shortLabel: 'Sanitation',
    emoji: '🗑️',
    gradient: 'from-emerald-500/8 via-teal-500/6 to-slate-500/10',
    tagBg: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200 border-emerald-200/90 dark:border-emerald-800/70',
    bar: 'bg-emerald-500',
  },
  STREETLIGHT: {
    label: 'Street Lighting',
    shortLabel: 'Lights',
    emoji: '💡',
    gradient: 'from-amber-500/8 via-slate-500/6 to-amber-500/10',
    tagBg: 'bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200 border-amber-200/90 dark:border-amber-800/60',
    bar: 'bg-amber-400',
  },
  DRAINAGE: {
    label: 'Drainage & Sewer',
    shortLabel: 'Drainage',
    emoji: '🚰',
    gradient: 'from-teal-500/8 via-cyan-500/6 to-slate-500/10',
    tagBg: 'bg-teal-50 text-teal-800 dark:bg-teal-950/50 dark:text-teal-200 border-teal-200/90 dark:border-teal-800/70',
    bar: 'bg-teal-500',
  },
  SCHOOL_SAFETY: {
    label: 'School Building Safety',
    shortLabel: 'Schools',
    emoji: '🏫',
    gradient: 'from-rose-500/8 via-slate-500/6 to-rose-500/10',
    tagBg: 'bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200 border-rose-200/90 dark:border-rose-800/70',
    bar: 'bg-rose-500',
  },
  OTHER: {
    label: 'Civic Infrastructure',
    shortLabel: 'Other',
    emoji: '🏛️',
    gradient: 'from-indigo-500/8 via-slate-500/6 to-indigo-500/10',
    tagBg: 'bg-indigo-50 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200 border-indigo-200/90 dark:border-indigo-800/70',
    bar: 'bg-indigo-500',
  },
};

export const STATUS_CONFIG = {
  PENDING: {
    label: 'Pending Review',
    color: 'bg-amber-600 text-white',
    icon: Clock,
    badgeSoft: 'bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/70',
  },
  VERIFIED: {
    label: 'Verified',
    color: 'bg-sky-600 text-white',
    icon: ShieldCheck,
    badgeSoft: 'bg-sky-50 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300 border border-sky-200/80 dark:border-sky-800/70',
  },
  IN_PROGRESS: {
    label: 'In Progress',
    color: 'bg-indigo-600 text-white',
    icon: Wrench,
    badgeSoft: 'bg-indigo-50 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/70',
  },
  RESOLVED: {
    label: 'Resolved',
    color: 'bg-emerald-600 text-white',
    icon: CheckCircle2,
    badgeSoft: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/70',
  },
  REJECTED: {
    label: 'Closed',
    color: 'bg-rose-600 text-white',
    icon: XCircle,
    badgeSoft: 'bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/70',
  },
};

export const PRIORITY_STYLES = {
  CRITICAL: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800/80',
  HIGH: 'bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300 border-orange-200 dark:border-orange-800/80',
  MEDIUM: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200 dark:border-amber-800/80',
  LOW: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700',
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
      className={`inline-flex items-center gap-1 rounded-full font-bold whitespace-nowrap ${
        compact ? 'px-2.5 py-0.5 text-[10px]' : 'px-3 py-1 text-[11px]'
      } ${
        isGovt
          ? 'bg-blue-600 text-white shadow-xs'
          : 'bg-emerald-600 text-white shadow-xs'
      }`}
    >
      {isGovt ? <Building2 className="w-3 h-3 shrink-0" /> : <Users2 className="w-3 h-3 shrink-0" />}
      <span>{isGovt ? 'Govt Resolved' : 'Community Resolved'}</span>
    </span>
  );
}
