import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, ShieldCheck, CheckCircle2, Clock, Wrench, XCircle, Loader2 } from 'lucide-react';
import { updateIssueStatusApi } from '../api/issues';

const STATUS_TRANSITIONS = [
  { id: 'PENDING', label: 'Pending Review', desc: 'Awaiting on-site verification', icon: Clock, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/40' },
  { id: 'VERIFIED', label: 'Verified', desc: 'Legitimate issue confirmed by verifier', icon: ShieldCheck, color: 'text-sky-600 bg-sky-50 dark:bg-sky-950/40' },
  { id: 'IN_PROGRESS', label: 'Work In Progress', desc: 'Department crew or volunteers dispatched', icon: Wrench, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40' },
  { id: 'RESOLVED', label: 'Resolved', desc: 'Completion documented with source attribution', icon: CheckCircle2, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40' },
  { id: 'REJECTED', label: 'Close / Reject', desc: 'Duplicate or invalid report', icon: XCircle, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/40' },
];

export function StatusUpdateModal({ issue, isOpen, onClose, showToast }) {
  const queryClient = useQueryClient();
  const [selectedStatus, setSelectedStatus] = useState(issue?.status || 'IN_PROGRESS');
  const [notes, setNotes] = useState('');
  const [resolutionSource, setResolutionSource] = useState(
    issue?.adoptedByGroupId ? 'COMMUNITY_RESOLVED' : 'GOVERNMENT_RESOLVED'
  );

  const updateMutation = useMutation({
    mutationFn: () =>
      updateIssueStatusApi(issue.id, {
        status: selectedStatus,
        notes: notes.trim() || undefined,
        resolutionSource: selectedStatus === 'RESOLVED' ? resolutionSource : undefined,
      }),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['issue-detail', issue.id] });
      queryClient.invalidateQueries({ queryKey: ['analytics-summary'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-historical'] });
      showToast(`Status updated to ${updated?.status || selectedStatus}!`, 'success');
      setNotes('');
      onClose();
    },
    onError: (err) => showToast(err.message || 'Failed to update status', 'error'),
  });

  if (!isOpen || !issue) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        className="chrome-panel relative w-full max-w-lg rounded-3xl z-10 overflow-hidden text-slate-900 dark:text-white"
      >
        <div className="p-5 border-b border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-base font-extrabold tracking-tight">Update Issue Status</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate">{issue.issueCode} • {issue.title}</p>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 inline-flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <div className="space-y-2">
            {STATUS_TRANSITIONS.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedStatus === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedStatus(item.id)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-2xl text-left border transition-all ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/30 border-blue-500 ring-1 ring-blue-500/30'
                      : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/60'
                  }`}
                >
                  <div className={`p-2 rounded-xl ${item.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 text-xs">
                    <div className="font-bold">{item.label}</div>
                    <div className="text-[11px] text-slate-500">{item.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedStatus === 'RESOLVED' && (
            <select
              value={resolutionSource}
              onChange={(e) => setResolutionSource(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-700 text-xs font-bold"
            >
              <option value="GOVERNMENT_RESOLVED">Attribution: Resolved by Government Authority</option>
              <option value="COMMUNITY_RESOLVED">Attribution: Resolved by Community Group</option>
            </select>
          )}

          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Audit timeline note (e.g., Crew dispatched / Inspection passed)..."
            className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
          />

          <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800/80 flex justify-end gap-2.5">
            <button type="button" onClick={onClose} className="chrome-btn-metal h-10 px-4 rounded-xl text-xs font-bold cursor-pointer">Cancel</button>
            <button
              type="button"
              onClick={() => updateMutation.mutate()}
              disabled={updateMutation.isPending}
              className="chrome-btn-primary h-10 inline-flex items-center gap-1.5 px-5 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {updateMutation.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Confirm Update</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
