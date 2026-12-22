import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Building2, ShieldCheck, UserCheck, PlusSquare, LogOut, LogIn,
  Sparkles, ChevronDown, Sun, Moon, Search, Users2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ROLES = [
  { id: 'CITIZEN', label: 'Citizen', desc: 'Report issues & support', icon: UserCheck, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700' },
  { id: 'OFFICER', label: 'Officer', desc: 'Resolve municipal complaints', icon: ShieldCheck, color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 border-blue-300 dark:border-blue-700' },
  { id: 'VERIFIER', label: 'Verifier', desc: 'Verify evidence & legitimacy', icon: Building2, color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700' },
  { id: 'COMMUNITY', label: 'Community', desc: 'Adopt SLA-elapsed issues', icon: Users2, color: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/40 border-teal-300 dark:border-teal-700' },
  { id: 'ADMIN', label: 'Admin', desc: 'Full governance access', icon: Sparkles, color: 'text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/40 border-purple-300 dark:border-purple-700' },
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
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand */}
        <div className="flex items-center gap-2.5 cursor-pointer select-none shrink-0" onClick={() => setActiveTab('feed')}>
          <div className="w-10 h-10 rounded-2xl chrome-logo-bezel p-0.5">
            <div className="w-full h-full bg-linear-to-b from-white to-slate-200 dark:from-slate-800 dark:to-slate-950 rounded-[14px] flex items-center justify-center shadow-inner">
              <span className="text-base font-black chrome-brand-text tracking-tight">
                PV
              </span>
            </div>
          </div>
          <div className="hidden sm:block">
            <span className="font-extrabold text-base tracking-tight chrome-brand-text flex items-center gap-1.5">
              Public Voice
              <span
                className={`w-2 h-2 rounded-full ${liveConnected ? 'bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.85)]' : 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.7)]'}`}
                title={liveConnected ? 'Live stream active' : 'Connecting...'}
              />
            </span>
            <span className="block text-[9px] font-sans font-bold tracking-[0.14em] text-slate-500 dark:text-slate-400 uppercase -mt-0.5">
              New India • Chrome Edition
            </span>
          </div>
        </div>

        {/* Desktop Tab Switcher */}
        <nav className="hidden md:flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs shrink-0">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                activeTab === t.id
                  ? 'bg-white dark:bg-slate-900 text-orange-600 dark:text-orange-400 shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.id === 'live' && (
                <span className={`w-1.5 h-1.5 rounded-full ${liveConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
              )}
              {t.label}
            </button>
          ))}
        </nav>

        {/* Search Bar */}
        <div className="hidden lg:flex items-center flex-1 max-w-xs">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              id="instagram-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search issue, code, ward..."
              className="w-full pl-9 pr-7 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-orange-500/40"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-2 text-xs text-slate-400 hover:text-slate-700">
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Metallic Chrome Day / Night Mode Switch */}
          <button
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label={isDark ? 'Switch to Day Mode' : 'Switch to Night Mode'}
            onClick={toggleTheme}
            className="chrome-theme-switch shrink-0"
            title={isDark ? 'Night Mode (Obsidian Titanium) — Click for Day Mode' : 'Day Mode (Brushed Platinum) — Click for Night Mode'}
          >
            <Sun className={`w-3.5 h-3.5 absolute left-2 pointer-events-none transition-opacity ${isDark ? 'opacity-40 text-amber-300' : 'opacity-0'}`} />
            <Moon className={`w-3.5 h-3.5 absolute right-2 pointer-events-none transition-opacity ${isDark ? 'opacity-0' : 'opacity-45 text-slate-600'}`} />
            <span className="chrome-theme-thumb">
              {isDark ? (
                <Moon className="w-3.5 h-3.5 text-sky-200 drop-shadow-[0_0_4px_rgba(125,211,252,0.8)]" />
              ) : (
                <Sun className="w-3.5 h-3.5 text-amber-500 drop-shadow-[0_0_4px_rgba(245,158,11,0.5)]" />
              )}
            </span>
          </button>

          {isAuthenticated && (
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold ${currentRoleInfo.color}`}
              >
                <currentRoleInfo.icon className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">{currentRoleInfo.label}</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>

              {roleDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setRoleDropdownOpen(false)} />
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-2 z-50">
                    <div className="px-2.5 py-1.5 border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400">
                      Switch Backend Account
                    </div>
                    <div className="p-1 space-y-1">
                      {ROLES.map((r) => (
                        <button
                          key={r.id}
                          onClick={() => handleRoleSwitch(r.id)}
                          className={`w-full flex items-center gap-2 p-2 rounded-xl text-left text-xs transition-colors ${
                            user?.role === r.id ? 'bg-orange-50 dark:bg-orange-950/40 text-orange-600 font-bold' : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <r.icon className="w-4 h-4 shrink-0" />
                          <div>
                            <div className="font-semibold">{r.label}</div>
                            <div className="text-[10px] text-slate-400">{r.desc}</div>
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
            whileTap={{ scale: 0.96 }}
            onClick={onOpenCreateModal}
            className="chrome-btn-primary flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-xs"
          >
            <PlusSquare className="w-4 h-4" />
            <span className="hidden sm:inline">Report</span>
          </motion.button>

          {isAuthenticated ? (
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="w-8 h-8 rounded-full bg-linear-to-tr from-amber-500 to-orange-600 flex items-center justify-center font-bold text-xs text-white shadow-xs"
              >
                {user?.fullName?.charAt(0) || 'U'}
              </button>
              {userMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-3 z-50">
                    <div className="pb-2 border-b border-slate-100 dark:border-slate-800">
                      <p className="text-sm font-bold truncate">{user?.fullName}</p>
                      <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded bg-orange-100 dark:bg-orange-950/60 text-orange-600 text-[10px] font-bold">
                        {user?.role}
                      </span>
                    </div>
                    <button
                      onClick={() => { logout(); setUserMenuOpen(false); }}
                      className="w-full mt-2 flex items-center gap-2 px-2.5 py-1.5 text-xs text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg font-semibold"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuthModal}
              className="chrome-btn-metal flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
