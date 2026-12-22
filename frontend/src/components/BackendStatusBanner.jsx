import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Server, Activity, RefreshCw, ChevronDown, ChevronUp, Terminal } from 'lucide-react';
import { pingBackend, BACKEND_STATE } from '../api/client';
import { API_BASE } from '../config/env';

export function BackendStatusBanner() {
  const [isLive, setIsLive] = useState(BACKEND_STATE.isLive);
  const [latency, setLatency] = useState(BACKEND_STATE.latency);
  const [checking, setChecking] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const apiHostLabel = API_BASE
    ? API_BASE.replace(/^https?:\/\//, '').replace(/\/$/, '')
    : 'Proxy / Local API';

  const checkStatus = useCallback(async () => {
    setChecking(true);
    const live = await pingBackend();
    setIsLive(live);
    setLatency(BACKEND_STATE.latency);
    setChecking(false);
  }, []);

  useEffect(() => {
    let active = true;
    const run = async () => {
      const live = await pingBackend();
      if (active) {
        setIsLive(live);
        setLatency(BACKEND_STATE.latency);
      }
    };
    run();
    const interval = setInterval(run, 25000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="chrome-status-strip text-[11px] font-mono transition-colors relative z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="relative flex h-2 w-2 shrink-0">
              {isLive ? (
                <>
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </>
              ) : (
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
              )}
            </span>
            <span className="font-semibold text-slate-600 dark:text-slate-300 shrink-0 hidden sm:inline">
              API Status:
            </span>
            {isLive ? (
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1.5 truncate">
                <span>Connected</span>
                {latency != null && (
                  <span className="num text-slate-500 dark:text-slate-400 font-normal">({latency}ms)</span>
                )}
              </span>
            ) : (
              <span className="text-rose-600 dark:text-rose-400 font-semibold truncate">
                Offline — Connecting to backend
              </span>
            )}
          </div>

          <button
            onClick={checkStatus}
            disabled={checking}
            className="chrome-btn-metal inline-flex items-center gap-1 h-6 px-2.5 rounded-md text-[10px] font-bold shrink-0 cursor-pointer"
            title="Ping backend"
          >
            <RefreshCw className={`w-2.5 h-2.5 ${checking ? 'animate-spin text-blue-500' : ''}`} />
            <span>Ping</span>
          </button>
        </div>

        <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 shrink-0">
          <span className="hidden md:inline truncate max-w-[260px]" title={apiHostLabel}>
            {apiHostLabel}
          </span>
          <button
            onClick={() => setExpanded(!expanded)}
            className="inline-flex items-center gap-1 h-6 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors font-semibold cursor-pointer"
          >
            <span>Diagnostics</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 px-4 sm:px-6 lg:px-8 py-4 overflow-hidden"
          >
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans">
              <div className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70">
                <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100 mb-1.5">
                  <Server className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span>Backend Configuration</span>
                </div>
                <div className="text-slate-600 dark:text-slate-400 space-y-1 font-mono text-[11px]">
                  <div className="truncate">Endpoint: {apiHostLabel}</div>
                  <div>Auth: JWT Bearer stateless</div>
                  <div>Live Stream: /api/live/stream</div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70">
                <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100 mb-1.5">
                  <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Live Data Sync</span>
                </div>
                <div className="text-slate-600 dark:text-slate-400 space-y-1 text-[11px]">
                  <div>PostgreSQL-backed REST API</div>
                  <div>Real-time SSE event invalidation</div>
                  <div>Canonical LGD & GPS lookup</div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70">
                <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-slate-100 mb-1.5">
                  <Terminal className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                  <span>Local Run Command</span>
                </div>
                <div className="text-slate-900 dark:text-slate-200 font-mono text-[11px] bg-slate-200/60 dark:bg-black/40 px-2.5 py-1.5 rounded-lg border border-slate-300/70 dark:border-slate-700">
                  mvnw spring-boot:run
                </div>
                <p className="text-[10px] text-slate-500 mt-1.5">
                  Auto-configured via env vars on Railway
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
