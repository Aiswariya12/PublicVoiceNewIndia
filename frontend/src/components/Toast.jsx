import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export function ToastContainer({ toasts, removeToast }) {
  return (
    <div className="fixed bottom-20 md:bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:w-96 z-50 flex flex-col gap-2.5 pointer-events-none">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: 32, scale: 0.94 }}
            transition={{ type: 'spring', damping: 26, stiffness: 360 }}
            className={`pointer-events-auto p-3.5 rounded-2xl shadow-xl border flex items-start gap-2.5 backdrop-blur-xl ${
              toast.type === 'error'
                ? 'bg-rose-50/95 dark:bg-rose-950/92 border-rose-200 dark:border-rose-500/40 text-rose-900 dark:text-rose-200'
                : toast.type === 'info'
                ? 'bg-blue-50/95 dark:bg-slate-900/95 border-blue-200 dark:border-blue-500/40 text-blue-950 dark:text-blue-200'
                : 'bg-emerald-50/95 dark:bg-emerald-950/92 border-emerald-200 dark:border-emerald-500/40 text-emerald-950 dark:text-emerald-200'
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {toast.type === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              ) : toast.type === 'info' ? (
                <Info className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              )}
            </div>
            <div className="flex-1 text-xs font-semibold leading-relaxed">
              {toast.message}
            </div>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="shrink-0 p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
