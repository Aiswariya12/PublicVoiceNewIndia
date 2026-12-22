import React from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { ClipboardList, Clock, Building2, Users2, TrendingUp, RefreshCw } from 'lucide-react';
import { getAnalyticsSummaryApi } from '../api/analytics';

export function StatsSummary({ selectedLocation }) {
  const locationId = selectedLocation?.id || null;
  const { data: stats, isLoading, refetch, isFetching } = useQuery({
    queryKey: ['analytics-summary', locationId],
    queryFn: () => getAnalyticsSummaryApi(locationId),
    refetchInterval: 30000,
  });

  const openPending = (stats?.pending ?? 0) + (stats?.verified ?? 0) + (stats?.inProgress ?? 0);

  const cards = [
    {
      title: 'Total Issues',
      value: stats?.totalReported ?? 0,
      icon: ClipboardList,
      accentBar: 'bg-slate-600 dark:bg-slate-400',
      iconColor: 'text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700',
      tag: `${stats?.resolutionRate ?? 0}% fixed`,
      tagColor: 'text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800',
    },
    {
      title: 'Govt. Resolved',
      value: stats?.resolvedByGovt ?? 0,
      icon: Building2,
      accentBar: 'bg-blue-600 dark:bg-blue-500',
      iconColor: 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border-blue-200/80 dark:border-blue-800/70',
      tag: 'Authority',
      tagColor: 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60',
    },
    {
      title: 'Community Resolved',
      value: stats?.resolvedByCommunity ?? 0,
      icon: Users2,
      accentBar: 'bg-emerald-600 dark:bg-emerald-500',
      iconColor: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/80 dark:border-emerald-800/70',
      tag: 'Citizens',
      tagColor: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60',
    },
    {
      title: 'Pending / Open',
      value: openPending,
      icon: Clock,
      accentBar: 'bg-amber-500 dark:bg-amber-400',
      iconColor: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60 border-amber-200/80 dark:border-amber-800/70',
      tag: `${stats?.verified ?? 0} verified`,
      tagColor: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/60',
    },
  ];

  return (
    <section className="w-full space-y-3">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="flex items-center gap-2 min-w-0">
          <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <h2 className="text-xs font-bold text-slate-800 dark:text-slate-200 tracking-wider uppercase truncate">
            {selectedLocation ? `${selectedLocation.name} Accountability Summary` : 'National Civic Accountability'}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-3 h-3 ${isFetching ? 'animate-spin text-blue-500' : ''}`} />
          <span>Sync</span>
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: idx * 0.04 }}
              className="chrome-panel chrome-card-hover relative overflow-hidden rounded-2xl p-4 flex flex-col justify-between h-full"
            >
              <span className={`absolute top-0 left-0 right-0 h-[3px] ${card.accentBar}`} />

              <div className="flex items-start justify-between gap-2 mb-3">
                <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 leading-snug">
                  {card.title}
                </span>
                <div className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${card.iconColor}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              <div className="flex items-baseline justify-between gap-2 mt-auto">
                {isLoading ? (
                  <div className="h-8 w-12 bg-slate-200 dark:bg-slate-800 animate-pulse rounded-lg" />
                ) : (
                  <div className="num text-2xl sm:text-[26px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
                    {card.value}
                  </div>
                )}
                <span className={`num text-[10px] font-bold px-2 py-0.5 rounded-md whitespace-nowrap ${card.tagColor}`}>
                  {card.tag}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
