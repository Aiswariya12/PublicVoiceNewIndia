import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import {
  BarChart3,
  Award,
  Building2,
  Users2,
  Clock,
  Download,
  Sparkles,
  Activity,
  Info,
} from 'lucide-react';
import {
  getDashboardStatsApi,
  getHistoricalStatsApi,
  getCsvExportUrl,
} from '../api/analytics';
import { CATEGORY_STYLES } from '../utils/civicConfig';

export function AnalyticsView({ selectedLocation }) {
  const [years, setYears] = useState(5);
  const locationId = selectedLocation?.id || null;

  const { data: stats, isLoading } = useQuery({
    queryKey: ['analytics-dashboard', locationId],
    queryFn: () => getDashboardStatsApi(locationId),
  });

  const { data: historical } = useQuery({
    queryKey: ['analytics-historical', locationId, years],
    queryFn: () => getHistoricalStatsApi(locationId, years),
  });

  const total = stats?.totalReported ?? 0;
  const resolvedGovt = stats?.resolvedByGovt ?? 0;
  const resolvedComm = stats?.resolvedByCommunity ?? 0;
  const pendingOpen = (stats?.pending ?? 0) + (stats?.verified ?? 0) + (stats?.inProgress ?? 0);
  const resolutionRate = stats?.resolutionRate ?? 0;
  const yearlyStats = historical?.yearlyStats || [];
  const maxBar = Math.max(1, ...yearlyStats.map((y) => Math.max(y.reported, y.govtResolved, y.communityResolved, y.pending)));

  const kpis = [
    {
      label: 'Total Reported',
      value: total,
      sub: `${stats?.verified ?? 0} verified • ${stats?.inProgress ?? 0} in progress`,
      icon: Activity,
      bar: 'bg-slate-600 dark:bg-slate-400',
      iconCls: 'text-slate-700 dark:text-slate-200',
      valCls: 'text-slate-900 dark:text-white',
    },
    {
      label: 'Govt. Resolved',
      value: resolvedGovt,
      sub: 'Official municipal & dept action',
      icon: Building2,
      bar: 'bg-blue-600 dark:bg-blue-500',
      iconCls: 'text-blue-600 dark:text-blue-400',
      valCls: 'text-blue-700 dark:text-blue-300',
    },
    {
      label: 'Community Resolved',
      value: resolvedComm,
      sub: 'Volunteer & NGO citizen drives',
      icon: Users2,
      bar: 'bg-emerald-600 dark:bg-emerald-500',
      iconCls: 'text-emerald-600 dark:text-emerald-400',
      valCls: 'text-emerald-700 dark:text-emerald-300',
    },
    {
      label: 'Still Pending',
      value: pendingOpen,
      sub: `Rate: ${resolutionRate}% • Avg: ${stats?.avgResolutionDays ?? 0}d`,
      icon: Clock,
      bar: 'bg-amber-500 dark:bg-amber-400',
      iconCls: 'text-amber-600 dark:text-amber-400',
      valCls: 'text-amber-600 dark:text-amber-300',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 text-slate-900 dark:text-white"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-5">
        <div className="flex items-start gap-3">
          <span className="p-2.5 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-800/70 shrink-0">
            <BarChart3 className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              {selectedLocation ? `${selectedLocation.name} Performance Dashboard` : 'National Transparency Analytics'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Verified breakdown of Government-Resolved, Community-Resolved, and Pending civic issues
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="chrome-segmented inline-flex items-center p-1 rounded-xl text-xs h-10">
            {[3, 5, 10].map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setYears(yr)}
                className={`h-8 px-3 rounded-lg font-bold transition-all cursor-pointer ${
                  years === yr
                    ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {yr}Y
              </button>
            ))}
          </div>

          <a
            href={getCsvExportUrl(locationId, years)}
            className="chrome-btn-primary h-10 inline-flex items-center gap-1.5 px-4 rounded-xl text-xs font-bold"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </a>
        </div>
      </div>

      {/* AI Performance Summary Banner */}
      {stats?.aiSummary && (
        <div className="chrome-panel rounded-3xl p-5 border-l-4 border-l-blue-600 dark:border-l-blue-500 flex items-start gap-3.5">
          <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/70 dark:border-blue-800/70 shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="text-xs sm:text-sm space-y-1">
            <div className="font-bold text-slate-900 dark:text-white flex flex-wrap items-center gap-2">
              <span>AI Governance Summary</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/70">
                Live DB Data
              </span>
            </div>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{stats.aiSummary}</p>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="chrome-panel relative overflow-hidden p-5 rounded-3xl flex flex-col justify-between h-full space-y-3"
            >
              <span className={`absolute top-0 left-0 right-0 h-[3px] ${k.bar}`} />
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                <span>{k.label}</span>
                <Icon className={`w-4 h-4 shrink-0 ${k.iconCls}`} />
              </div>
              <div className={`num text-3xl font-extrabold tracking-tight leading-none ${k.valCls}`}>
                {isLoading ? '—' : k.value}
              </div>
              <div className="num text-[11px] text-slate-500 dark:text-slate-400">{k.sub}</div>
            </div>
          );
        })}
      </div>

      {/* Historical Multi-Year Chart */}
      <div className="chrome-panel rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>{years}-Year Historical Resolution Progress</span>
            </h2>
            {historical?.aiTrendSummary && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{historical.aiTrendSummary}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-4 text-[11px] font-bold text-slate-600 dark:text-slate-300 shrink-0">
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-blue-600" />Govt</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />Community</span>
            <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-amber-400" />Pending</span>
          </div>
        </div>

        <div className="grid gap-3 pt-2" style={{ gridTemplateColumns: `repeat(${Math.max(1, yearlyStats.length)}, minmax(0, 1fr))` }}>
          {yearlyStats.map((row) => {
            const govtPct = (row.govtResolved / maxBar) * 100;
            const commPct = (row.communityResolved / maxBar) * 100;
            const pendPct = (row.pending / maxBar) * 100;
            return (
              <div key={row.year} className="flex flex-col items-center gap-2.5 min-w-0">
                <div className="w-full h-48 bg-slate-100/70 dark:bg-slate-800/45 rounded-2xl px-2 pt-4 pb-0 flex items-end justify-center gap-1.5 border border-slate-200/70 dark:border-slate-700/60 overflow-hidden">
                  <div
                    className="w-3.5 sm:w-5 bg-linear-to-t from-blue-700 to-blue-500 rounded-t-md transition-all duration-500"
                    style={{ height: `${Math.max(row.govtResolved > 0 ? 8 : 0, govtPct)}%` }}
                    title={`Govt Resolved: ${row.govtResolved}`}
                  />
                  <div
                    className="w-3.5 sm:w-5 bg-linear-to-t from-emerald-600 to-emerald-400 rounded-t-md transition-all duration-500"
                    style={{ height: `${Math.max(row.communityResolved > 0 ? 8 : 0, commPct)}%` }}
                    title={`Community Resolved: ${row.communityResolved}`}
                  />
                  <div
                    className="w-3.5 sm:w-5 bg-linear-to-t from-amber-500 to-amber-300 rounded-t-md transition-all duration-500"
                    style={{ height: `${Math.max(row.pending > 0 ? 8 : 0, pendPct)}%` }}
                    title={`Pending: ${row.pending}`}
                  />
                </div>
                <div className="text-center leading-tight">
                  <div className="num text-xs font-extrabold font-mono text-slate-900 dark:text-white">{row.year}</div>
                  <div className="num text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">{row.reported} issues</div>
                  {row.avgResolutionDays > 0 && (
                    <div className="num text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-semibold mt-0.5">
                      avg {row.avgResolutionDays}d
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Split: Category Breakdown + Department Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 chrome-panel rounded-3xl p-5 sm:p-6 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
            Category Breakdown
          </h3>
          <div className="space-y-3.5">
            {Object.entries(stats?.categoryBreakdown || {}).map(([key, count]) => {
              const meta = CATEGORY_STYLES[key] || CATEGORY_STYLES.OTHER;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-700 dark:text-slate-200">{meta.emoji} {meta.label}</span>
                    <span className="num font-mono text-slate-500 dark:text-slate-400">{count} ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full ${meta.bar} transition-all duration-500`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 chrome-panel rounded-3xl p-5 sm:p-6 space-y-4 overflow-hidden">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Responsible Department Performance</span>
          </h3>
          <div className="overflow-x-auto -mx-2 px-2">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-800">
                  <th className="py-2.5 pr-4">Department</th>
                  <th className="py-2.5 px-3 text-center">Assigned</th>
                  <th className="py-2.5 px-3 text-center">Resolved</th>
                  <th className="py-2.5 px-3 text-left w-32">Rate</th>
                  <th className="py-2.5 pl-3 text-right">Avg Days</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/80">
                {(stats?.departmentPerformance || []).map((dept) => (
                  <tr key={dept.id} className="hover:bg-slate-100/60 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3 pr-4 align-middle">
                      <div className="font-bold text-slate-900 dark:text-white">{dept.name}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {dept.nodalOfficer} • SLA {dept.slaHours}h
                      </div>
                    </td>
                    <td className="num py-3 px-3 text-center font-mono align-middle">{dept.totalAssigned}</td>
                    <td className="num py-3 px-3 text-center font-mono text-emerald-600 dark:text-emerald-400 font-bold align-middle">
                      {dept.resolved}
                    </td>
                    <td className="py-3 px-3 align-middle">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden min-w-[48px]">
                          <div
                            className="h-full rounded-full bg-linear-to-r from-blue-600 to-emerald-500"
                            style={{ width: `${Math.min(100, Math.max(0, dept.resolutionRate || 0))}%` }}
                          />
                        </div>
                        <span className="num font-mono text-[10px] font-bold text-slate-700 dark:text-slate-300 w-9 text-right">
                          {dept.resolutionRate}%
                        </span>
                      </div>
                    </td>
                    <td className="num py-3 pl-3 text-right font-mono text-slate-500 dark:text-slate-400 align-middle">
                      {dept.avgResolutionDays > 0 ? `${dept.avgResolutionDays}d` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Transparency Disclaimer */}
      <div className="chrome-panel p-4 rounded-2xl flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400">
        <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {stats?.recordsNote || 'All metrics are computed strictly from verified PostgreSQL records. Incomplete records are flagged transparently and never auto-attributed to political parties.'}
        </p>
      </div>
    </motion.div>
  );
}
