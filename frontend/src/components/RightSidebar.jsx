import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Award, Sparkles, ArrowUpRight, ShieldCheck, UserCheck, Building2, Users2, Radio } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getDepartmentsApi } from '../api/departments';

export function RightSidebar({ selectedLocation, onOpenCreateModal, onOpenLiveTab, liveEvents = [], showToast }) {
  const { user, isAuthenticated, switchRole } = useAuth();

  const { data: departments = [] } = useQuery({
    queryKey: ['departments', selectedLocation?.id || null],
    queryFn: () => getDepartmentsApi(selectedLocation?.id || null),
  });

  const handleSwitch = async (roleId) => {
    const res = await switchRole(roleId);
    if (res?.success) showToast?.(`Signed in as ${res.user?.fullName} (${roleId})`, 'success');
    else showToast?.(res?.error || 'Sign-in failed', 'error');
  };

  return (
    <aside className="w-80 xl:w-[360px] shrink-0 hidden lg:block lg:sticky lg:top-22 space-y-5 select-none">
      {/* User / Role Card */}
      <div className="chrome-panel rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-linear-to-br from-blue-600 via-sky-500 to-emerald-500 p-[2px] shrink-0">
              <div className="w-full h-full rounded-full bg-white dark:bg-slate-900 flex items-center justify-center font-extrabold text-sm text-slate-900 dark:text-white">
                {user?.fullName?.charAt(0) || 'P'}
              </div>
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm text-slate-900 dark:text-white truncate">{user?.fullName || 'Public Viewer'}</div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{user?.email || 'Sign in to report & verify'}</div>
            </div>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/70 shrink-0">
            {isAuthenticated ? user?.role : 'GUEST'}
          </span>
        </div>

        <div className="pt-3.5 border-t border-slate-200/70 dark:border-slate-800/80">
          <div className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2.5">
            Quick Demo Account Switch
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'CITIZEN', label: 'Citizen', icon: UserCheck },
              { id: 'OFFICER', label: 'Officer', icon: ShieldCheck },
              { id: 'VERIFIER', label: 'Verifier', icon: Building2 },
              { id: 'COMMUNITY', label: 'Community', icon: Users2 },
            ].map((r) => {
              const Icon = r.icon;
              const active = user?.role === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleSwitch(r.id)}
                  className={`h-9 inline-flex items-center justify-center gap-1.5 px-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'chrome-btn-primary font-bold'
                      : 'bg-slate-100/90 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Backend Department Performance */}
      <div className="chrome-panel rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
            <span>Department Performance</span>
          </h3>
          <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-bold bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/70 px-2 py-0.5 rounded-md shrink-0">
            Live DB
          </span>
        </div>

        <div className="space-y-3.5">
          {departments.slice(0, 5).map((dept, idx) => (
            <div key={dept.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs gap-2">
                <div className="min-w-0 flex items-center gap-2">
                  <span className="num text-[10px] font-mono font-semibold text-slate-400 w-4 shrink-0">
                    0{idx + 1}
                  </span>
                  <span className="font-bold text-slate-800 dark:text-slate-100 truncate">{dept.name}</span>
                </div>
                <span className="num font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                  {dept.resolutionRate}%
                </span>
              </div>
              <div className="pl-6 space-y-1">
                <div className="w-full h-1.5 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-linear-to-r from-blue-600 to-emerald-500 transition-all duration-500"
                    style={{ width: `${Math.min(100, Math.max(0, dept.resolutionRate || 0))}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 num">
                  <span>{dept.totalAssigned} assigned • SLA {dept.slaHours}h</span>
                  <span>{dept.resolved} fixed</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mini Live Feed Ticker */}
      <div className="chrome-panel rounded-3xl p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
            <Radio className="w-4 h-4 text-emerald-500 animate-pulse shrink-0" />
            <span>Live Updates</span>
          </h3>
          <button
            type="button"
            onClick={onOpenLiveTab}
            className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
          >
            Open Map →
          </button>
        </div>

        {liveEvents.length > 0 ? (
          <div className="space-y-2 text-[11px]">
            {liveEvents.slice(0, 3).map((ev) => (
              <div
                key={ev.id}
                className="p-3 rounded-xl bg-slate-100/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60"
              >
                <p className="font-semibold text-slate-800 dark:text-slate-200 leading-snug">{ev.message}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-mono">{ev.actorName}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Updates stream here live via SSE as issues are verified, adopted, or resolved.
          </p>
        )}
      </div>

      {/* SLA Callout */}
      <div className="chrome-panel rounded-3xl p-5 border-l-4 border-l-blue-600 dark:border-l-blue-500 space-y-2.5">
        <div className="font-bold text-xs uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <span>15-Day Accountability SLA</span>
        </div>
        <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-xs">
          Any issue left unresolved after 15 days becomes eligible for adoption by verified local community groups.
        </p>
        <button
          type="button"
          onClick={onOpenCreateModal}
          className="chrome-btn-warm w-full h-10 mt-1 rounded-xl font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <span>Report New Issue</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
}
