import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Building2, ShieldCheck, UserCheck, PlusSquare, LogOut, LogIn,
  Sparkles, ChevronDown, Sun, Moon, Search, Users2, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLES = [
  { id: 'CITIZEN', label: 'Citizen', desc: 'Report issues & support', icon: UserCheck, color: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800' },
  { id: 'OFFICER', label: 'Officer', desc: 'Resolve municipal complaints', icon: ShieldCheck, color: 'text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800' },
  { id: 'VERIFIER', label: 'Verifier', desc: 'Verify evidence & legitimacy', icon: Building2, color: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800' },
  { id: 'COMMUNITY', label: 'Community', desc: 'Adopt SLA-elapsed issues', icon: Users2, color: 'text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800' },
  { id: 'ADMIN', label: 'Admin', desc: 'Full governance access', icon: Sparkles, color: 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800' },
];

const TABS = [
  { id: 'feed', label: 'Feed' },
  { id: 'live', label: 'Live Track' },
  { id: 'community', label: 'Community' },
  { id: 'analytics', label: 'Analytics' },
];

export function Navbar({
  activeTab,
  setActiveTab,
  onOpenCreateModal,
  onOpenAuthModal,
  isDark,
  toggleTheme,
  searchQuery,
  setSearchQuery,
  liveConnected,
  showToast,
}) {
  const { user, isAuthenticated, logout, switchRole } = useAuth();
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const currentRoleInfo = ROLES.find((r) => r.id === user?.role) || ROLES[0];

  const handleRoleSwitch = async (roleId) => {
    setRoleDropdownOpen(false);
    const res = await switchRole(roleId);
    if (res?.success) {
      showToast?.(`Signed in as ${res.user?.fullName} (${roleId})`, 'success');
    } else {
      showToast?.(res?.error || 'Could not switch role', 'error');
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 lg:gap-5">
        {/* Brand */}
        <button
          type="button"
          className="flex items-center gap-3 text-left cursor-pointer select-none shrink-0"
          onClick={() => setActiveTab('feed')}
        >
          <div className="w-10 h-10 rounded-xl chrome-logo-bezel p-[2px]">
            <div className="w-full h-full bg-linear-to-b from-white to-slate-100 dark:from-slate-800 dark:to-slate-950 rounded-[10px] flex items-center justify-center shadow-inner">
              <span className="text-sm font-black chrome-brand-text tracking-tight">PV</span>
            </div>
          </div>
          <div className="hidden sm:block leading-tight">
            <span className="font-extrabold text-[15px] tracking-tight chrome-brand-text flex items-center gap-1.5">
              Public Voice
              <span
                className={`w-2 h-2 rounded-full ${liveConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}
                title={liveConnected ? 'Live stream active' : 'Connecting...'}
              />
            </span>
            <span className="block text-[10px] font-semibold tracking-[0.12em] text-slate-500 dark:text-slate-400 uppercase mt-0.5">
              New India Portal
            </span>
          </div>
        </button>

        {/* Desktop Tab Switcher */}
        <nav className="hidden md:flex items-center p-1 rounded-xl chrome-segmented text-xs shrink-0 h-10">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`h-8 px-3.5 rounded-lg font-bold transition-all whitespace-nowrap inline-flex items-center gap-1.5 cursor-pointer ${
                activeTab === t.id
                  ? 'bg-white dark:bg-slate-800 text-blue-700 dark:text-blue-300 shadow-sm border border-slate-200/70 dark:border-slate-700/80'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-transparent'
              }`}
            >
              {t.id === 'live' && (
                <span className={`w-1.5 h-1.5 rounded-full ${liveConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
              )}
              <span>{t.label}</span>
            </button>
          ))}
        </nav>

        {/* Search Bar */}
        <div className="hidden lg:flex items-center flex-1 max-w-xs">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              id="instagram-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search issue, code, ward..."
              className="w-full h-10 pl-10 pr-8 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Metallic Chrome Day / Night Mode Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label={isDark ? 'Switch to Day Mode' : 'Switch to Night Mode'}
            onClick={toggleTheme}
            className="chrome-theme-switch shrink-0"
            title={isDark ? 'Night Mode — Click for Day Mode' : 'Day Mode — Click for Night Mode'}
          >
            <Sun className={`w-3.5 h-3.5 absolute left-2 pointer-events-none transition-opacity ${isDark ? 'opacity-40 text-amber-300' : 'opacity-0'}`} />
            <Moon className={`w-3.5 h-3.5 absolute right-2 pointer-events-none transition-opacity ${isDark ? 'opacity-0' : 'opacity-50 text-slate-600'}`} />
            <span className="chrome-theme-thumb">
              {isDark ? (
                <Moon className="w-3.5 h-3.5 text-sky-200" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-amber-500" />
              )}
            </span>
          </button>

          {isAuthenticated && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className={`h-9 inline-flex items-center gap-1.5 px-2.5 rounded-xl border text-xs font-bold cursor-pointer ${currentRoleInfo.color}`}
              >
                <currentRoleInfo.icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden xl:inline">{currentRoleInfo.label}</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>

              {roleDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setRoleDropdownOpen(false)} />
                  <div className="chrome-panel absolute right-0 mt-2 w-60 rounded-2xl p-2 z-50">
                    <div className="px-2.5 py-2 border-b border-slate-200/70 dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Switch Backend Account
                    </div>
                    <div className="pt-1.5 space-y-0.5">
                      {ROLES.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => handleRoleSwitch(r.id)}
                          className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                            user?.role === r.id
                              ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 font-bold'
                              : 'hover:bg-slate-100 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          <r.icon className="w-4 h-4 shrink-0" />
                          <div className="min-w-0">
                            <div className="font-semibold leading-tight">{r.label}</div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{r.desc}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          <motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={onOpenCreateModal}
            className="chrome-btn-primary h-9 inline-flex items-center gap-1.5 px-3.5 rounded-xl font-bold text-xs cursor-pointer"
          >
            <PlusSquare className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Report</span>
          </motion.button>

          {isAuthenticated ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="w-9 h-9 rounded-full bg-linear-to-br from-blue-600 to-indigo-700 flex items-center justify-center font-bold text-xs text-white shadow-sm ring-2 ring-white/80 dark:ring-slate-700/80 cursor-pointer"
              >
                {user?.fullName?.charAt(0) || 'U'}
              </button>
              {userMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                  <div className="chrome-panel absolute right-0 mt-2 w-60 rounded-2xl p-3 z-50">
                    <div className="pb-2.5 border-b border-slate-200/70 dark:border-slate-800">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user?.fullName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
                      <span className="inline-block mt-1.5 px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800 text-[10px] font-bold">
                        {user?.role}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => { logout(); setUserMenuOpen(false); }}
                      className="w-full mt-2 flex items-center gap-2 px-2.5 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl font-semibold cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="chrome-btn-metal h-9 inline-flex items-center gap-1.5 px-3.5 rounded-xl text-xs font-bold cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
