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
    <aside className="w-80 shrink-0 hidden lg:block space-y-5 select-none">
      {/* User / Role Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-full bg-linear-to-tr from-amber-500 via-orange-500 to-emerald-500 p-0.5 shrink-0">
              <div className="w-full h-full rounded-full bg-white dark:bg-slate-900 flex items-center justify-center font-black text-sm">
                {user?.fullName?.charAt(0) || 'P'}
              </div>
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm truncate">{user?.fullName || 'Public Viewer'}</div>
              <div className="text-[11px] text-slate-500 truncate">{user?.email || 'Sign in to report & verify'}</div>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 shrink-0">
            {isAuthenticated ? user?.role : 'GUEST'}
          </span>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
            Quick Backend Account Switch:
          </div>
          <div className="grid grid-cols-2 gap-1.5">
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
                  onClick={() => handleSwitch(r.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-orange-500 text-white font-bold shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{r.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Backend Department Performance */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
            <Award className="w-4 h-4 text-orange-500" />
            Department Performance
          </h3>
          <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md">
            Live DB
          </span>
        </div>

        <div className="space-y-2.5">
          {departments.slice(0, 5).map((dept, idx) => (
            <div key={dept.id} className="flex items-center justify-between text-xs gap-2">
              <div className="min-w-0">
                <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-slate-400">0{idx + 1}</span>
                  <span className="truncate">{dept.name}</span>
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {dept.totalAssigned} assigned • SLA {dept.slaHours}h
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{dept.resolutionRate}%</span>
                <div className="text-[10px] text-slate-400">{dept.resolved} fixed</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mini Live Feed Ticker */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
            <Radio className="w-4 h-4 text-emerald-500 animate-pulse" />
            Live Updates
          </h3>
          <button onClick={onOpenLiveTab} className="text-[11px] font-bold text-orange-500 hover:underline">
            Open Map →
          </button>
        </div>

        {liveEvents.length > 0 ? (
          <div className="space-y-2 text-[11px]">
            {liveEvents.slice(0, 3).map((ev) => (
              <div key={ev.id} className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
                <p className="font-semibold text-slate-800 dark:text-slate-200 leading-snug">{ev.message}</p>
                <p className="text-[10px] text-slate-400 mt-0.5 font-mono">{ev.actorName}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-slate-400">All updates stream here live via SSE as issues change status.</p>
        )}
      </div>

      {/* SLA Callout */}
      <div className="bg-linear-to-br from-orange-500/10 via-amber-500/5 to-emerald-500/10 border border-orange-200 dark:border-orange-900/40 rounded-3xl p-5 text-xs space-y-2">
        <div className="font-bold text-orange-950 dark:text-orange-200 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-orange-500" />
          <span>PublicVoice Accountability SLA</span>
        </div>
        <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-[11px]">
          Every issue unresolved after 15 days becomes eligible for adoption by verified local community groups.
        </p>
        <button
          onClick={onOpenCreateModal}
          className="chrome-btn-primary w-full mt-2 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1"
        >
          <span>Report New Issue</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
}
