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
  const maxBar = Math.max(1, ...yearlyStats.map((y) => y.reported));

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 text-slate-900 dark:text-white"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400 border border-orange-200 dark:border-orange-800">
              <BarChart3 className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-black">
              {selectedLocation ? `${selectedLocation.name} Performance Dashboard` : 'National Transparency Analytics'}
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Clear distinction between Government-Resolved, Community-Resolved, and Pending civic issues
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
            {[3, 5, 10].map((yr) => (
              <button
                key={yr}
                onClick={() => setYears(yr)}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
                  years === yr
                    ? 'bg-orange-500 text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {yr}Y
              </button>
            ))}
          </div>

          <a
            href={getCsvExportUrl(locationId, years)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:opacity-90 transition-opacity"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </a>
        </div>
      </div>

      {/* AI Performance Summary Banner */}
      {stats?.aiSummary && (
        <div className="p-4 rounded-3xl bg-linear-to-r from-orange-50 via-amber-50 to-emerald-50 dark:from-orange-950/30 dark:via-slate-900 dark:to-emerald-950/30 border border-orange-200 dark:border-orange-900/50 flex items-start gap-3">
          <div className="p-2 rounded-xl bg-white dark:bg-slate-900 text-orange-500 shadow-xs shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="text-xs sm:text-sm space-y-1">
            <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>AI Governance Summary</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 text-emerald-600 dark:text-emerald-400">
                Live DB Data
              </span>
            </div>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{stats.aiSummary}</p>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <span>Total Reported</span>
            <Activity className="w-4 h-4 text-orange-500" />
          </div>
          <div className="text-3xl font-black">{isLoading ? '...' : total}</div>
          <div className="text-[11px] text-slate-500">
            {stats?.verified ?? 0} verified • {stats?.inProgress ?? 0} in progress
          </div>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-900/50 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-blue-600 dark:text-blue-400 uppercase">
            <span>Govt. Resolved</span>
            <Building2 className="w-4 h-4" />
          </div>
          <div className="text-3xl font-black text-blue-700 dark:text-blue-300">{isLoading ? '...' : resolvedGovt}</div>
          <div className="text-[11px] text-slate-500">Official municipal / dept action</div>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/50 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase">
            <span>Community Resolved</span>
            <Users2 className="w-4 h-4" />
          </div>
          <div className="text-3xl font-black text-emerald-700 dark:text-emerald-300">{isLoading ? '...' : resolvedComm}</div>
          <div className="text-[11px] text-slate-500">Volunteer & NGO citizen drives</div>
        </div>

        <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/50 shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-amber-600 dark:text-amber-400 uppercase">
            <span>Still Pending</span>
            <Clock className="w-4 h-4" />
          </div>
          <div className="text-3xl font-black text-amber-600 dark:text-amber-300">{isLoading ? '...' : pendingOpen}</div>
          <div className="text-[11px] text-slate-500">
            Rate: <strong>{resolutionRate}%</strong> • Avg: <strong>{stats?.avgResolutionDays ?? 0}d</strong>
          </div>
        </div>
      </div>

      {/* Historical Multi-Year Chart */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-orange-500" />
              <span>{years}-Year Historical Resolution Progress</span>
            </h2>
            {historical?.aiTrendSummary && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{historical.aiTrendSummary}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-3 text-[11px] font-bold">
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-blue-500" />Govt</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-emerald-500" />Community</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded bg-amber-400" />Pending</span>
          </div>
        </div>

        <div className="grid gap-3 pt-2" style={{ gridTemplateColumns: `repeat(${Math.max(1, yearlyStats.length)}, minmax(0, 1fr))` }}>
          {yearlyStats.map((row) => {
            const govtPct = (row.govtResolved / maxBar) * 100;
            const commPct = (row.communityResolved / maxBar) * 100;
            const pendPct = (row.pending / maxBar) * 100;
            return (
              <div key={row.year} className="flex flex-col items-center gap-2 min-w-0">
                <div className="w-full h-44 bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-2 flex items-end justify-center gap-1 border border-slate-100 dark:border-slate-800">
                  <div
                    className="w-3 sm:w-5 bg-blue-500 rounded-t-md transition-all duration-500"
                    style={{ height: `${Math.max(row.govtResolved > 0 ? 10 : 0, govtPct)}%` }}
                    title={`Govt Resolved: ${row.govtResolved}`}
                  />
                  <div
                    className="w-3 sm:w-5 bg-emerald-500 rounded-t-md transition-all duration-500"
                    style={{ height: `${Math.max(row.communityResolved > 0 ? 10 : 0, commPct)}%` }}
                    title={`Community Resolved: ${row.communityResolved}`}
                  />
                  <div
                    className="w-3 sm:w-5 bg-amber-400 rounded-t-md transition-all duration-500"
                    style={{ height: `${Math.max(row.pending > 0 ? 10 : 0, pendPct)}%` }}
                    title={`Pending: ${row.pending}`}
                  />
                </div>
                <div className="text-center">
                  <div className="text-xs font-black font-mono">{row.year}</div>
                  <div className="text-[10px] text-slate-500">{row.reported} issues</div>
                  {row.avgResolutionDays > 0 && (
                    <div className="text-[9px] text-emerald-600 dark:text-emerald-400 font-mono">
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold uppercase tracking-wider">Category Breakdown</h3>
          <div className="space-y-3">
            {Object.entries(stats?.categoryBreakdown || {}).map(([key, count]) => {
              const meta = CATEGORY_STYLES[key] || CATEGORY_STYLES.OTHER;
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={key} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>{meta.emoji} {meta.label}</span>
                    <span className="font-mono text-slate-500">{count} ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full ${meta.bar} transition-all duration-500`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4 overflow-hidden">
          <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-500" />
            <span>Responsible Department Performance</span>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="text-[11px] uppercase text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <th className="py-2 pr-3">Department</th>
                  <th className="py-2 px-2 text-center">Assigned</th>
                  <th className="py-2 px-2 text-center">Resolved</th>
                  <th className="py-2 px-2 text-center">Rate</th>
                  <th className="py-2 pl-2 text-right">Avg Days</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {(stats?.departmentPerformance || []).map((dept) => (
                  <tr key={dept.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 pr-3">
                      <div className="font-bold text-slate-900 dark:text-white">{dept.name}</div>
                      <div className="text-[10px] text-slate-400">{dept.nodalOfficer} • SLA {dept.slaHours}h</div>
                    </td>
                    <td className="py-2.5 px-2 text-center font-mono">{dept.totalAssigned}</td>
                    <td className="py-2.5 px-2 text-center font-mono text-emerald-600 dark:text-emerald-400 font-bold">
                      {dept.resolved}
                    </td>
                    <td className="py-2.5 px-2 text-center">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 font-bold text-[10px]">
                        {dept.resolutionRate}%
                      </span>
                    </td>
                    <td className="py-2.5 pl-2 text-right font-mono text-slate-500">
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
      <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400">
        <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
        <p>{stats?.recordsNote || 'All metrics are computed strictly from verified PostgreSQL records. Incomplete records are flagged transparently and never auto-attributed to political parties.'}</p>
      </div>
    </motion.div>
  );
}
