import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  X, MapPin, User, CheckCircle2, Wrench, ShieldCheck, Building2, Camera,
  MessageCircle, Send, AlertTriangle, Loader2, ExternalLink, Clock,
} from 'lucide-react';
import {
  getIssueDetailApi,
  verifyIssueApi,
  resolveIssueApi,
  addCommentApi,
  uploadIssueMediaApi,
} from '../api/issues';
import { useAuth } from '../context/AuthContext';
import { CATEGORY_STYLES, STATUS_CONFIG, PRIORITY_STYLES, ResolutionBadge, formatTimeAgo } from '../utils/civicConfig';
import { resolveMediaUrl } from '../config/env';

export function IssueDetailModal({ issue, isOpen, onClose, onUpdateStatus, showToast }) {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const [commentText, setCommentText] = useState('');
  const [uploadType, setUploadType] = useState('BEFORE_PHOTO');
  const [resSource, setResSource] = useState('GOVERNMENT_RESOLVED');
  const [resNotes, setResNotes] = useState('');
  const [showResolveBox, setShowResolveBox] = useState(false);

  const { data: detail, isLoading } = useQuery({
    queryKey: ['issue-detail', issue?.id],
    queryFn: () => getIssueDetailApi(issue.id),
    enabled: isOpen && !!issue?.id,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['issue-detail', issue?.id] });
    queryClient.invalidateQueries({ queryKey: ['issues'] });
    queryClient.invalidateQueries({ queryKey: ['analytics-summary'] });
    queryClient.invalidateQueries({ queryKey: ['analytics-dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['analytics-historical'] });
  };

  const commentMut = useMutation({
    mutationFn: (text) => addCommentApi(issue.id, text),
    onSuccess: () => {
      setCommentText('');
      invalidateAll();
      showToast('Comment saved to PostgreSQL record!', 'success');
    },
    onError: (err) => showToast(err.message || 'Could not post comment', 'error'),
  });

  const verifyMut = useMutation({
    mutationFn: (verified) =>
      verifyIssueApi(issue.id, {
        verified,
        notes: verified ? 'Verified via detail review console.' : 'Rejected after review.',
        evidenceRecordVerified: verified,
      }),
    onSuccess: () => {
      invalidateAll();
      showToast('Verification decision recorded!', 'success');
    },
    onError: (err) => showToast(err.message || 'Verification failed', 'error'),
  });

  const resolveMut = useMutation({
    mutationFn: () =>
      resolveIssueApi(issue.id, {
        resolutionSource: resSource,
        resolutionNotes: resNotes || 'Work completed and documented.',
        evidenceRecordVerified: true,
      }),
    onSuccess: () => {
      setShowResolveBox(false);
      setResNotes('');
      invalidateAll();
      showToast('Issue marked RESOLVED with documented source!', 'success');
    },
    onError: (err) => showToast(err.message || 'Resolution update failed', 'error'),
  });

  const mediaMut = useMutation({
    mutationFn: ({ file, mediaType }) => uploadIssueMediaApi(issue.id, file, mediaType),
    onSuccess: () => {
      invalidateAll();
      showToast('Evidence photo uploaded!', 'success');
    },
    onError: (err) => showToast(err.message || 'Upload failed', 'error'),
  });

  if (!isOpen || !issue) return null;

  const full = detail?.issue || issue;
  const timeline = detail?.timeline || [];
  const media = detail?.media || [];
  const comments = detail?.comments || [];
  const cat = CATEGORY_STYLES[full.category] || CATEGORY_STYLES.OTHER;
  const stat = STATUS_CONFIG[full.status] || STATUS_CONFIG.PENDING;
  const canManage = ['OFFICER', 'VERIFIER', 'ADMIN', 'COMMUNITY'].includes(user?.role);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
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
        className="chrome-panel relative w-full max-w-3xl max-h-[92vh] flex flex-col rounded-3xl z-10 overflow-hidden text-slate-900 dark:text-white"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-200/70 dark:border-slate-800/80 flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="num text-xs font-mono font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/70 px-2 py-0.5 rounded-md">
                {full.issueCode}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${stat.color}`}>{stat.label}</span>
              <ResolutionBadge source={full.resolutionSource} compact />
              {full.priority && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${PRIORITY_STYLES[full.priority] || ''}`}>
                  {full.priority}
                </span>
              )}
            </div>
            <h2 className="text-base sm:text-lg font-extrabold leading-snug tracking-tight">{full.title}</h2>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 inline-flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* AI Alerts */}
          {(full.aiSuspiciousFlag || full.aiDuplicateWarning) && (
            <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700 text-xs text-amber-800 dark:text-amber-200 space-y-1">
              {full.aiSuspiciousFlag && (
                <p className="flex items-start gap-1.5 font-semibold">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>Suspicious Evidence Flag: {full.aiSuspiciousReason}</span>
                </p>
              )}
              {full.aiDuplicateWarning && (
                <p className="flex items-start gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>AI Duplicate Note: {full.aiDuplicateWarning}</span>
                </p>
              )}
            </div>
          )}

          {/* Meta Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60">
              <div className="text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-orange-500" /> Canonical Location
              </div>
              <p className="font-bold">{full.locationName}</p>
              {full.locationLgdCode && <p className="text-[10px] font-mono text-slate-500 mt-0.5">{full.locationLgdCode}</p>}
              {full.latitude != null && full.longitude != null && (
                <a
                  href={`https://www.openstreetmap.org/?mlat=${full.latitude}&mlon=${full.longitude}#map=15/${full.latitude}/${full.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[10px] text-blue-600 dark:text-blue-400 font-bold mt-1 hover:underline"
                >
                  <ExternalLink className="w-3 h-3" /> Open Map
                </a>
              )}
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60">
              <div className="text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-blue-500" /> Department & Record
              </div>
              <p className="font-bold">{full.departmentName || 'Unassigned'}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">
                {full.administrationLabel || 'Administration unrecorded'}
                {full.tenurePeriod ? ` (${full.tenurePeriod})` : ''}
              </p>
              <p className="text-[10px] mt-1 font-semibold text-emerald-600 dark:text-emerald-400">
                {full.evidenceRecordVerified ? '✓ Verified documentation' : 'Record verification pending'}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60">
              <div className="text-[10px] font-bold uppercase text-slate-400 mb-1 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-emerald-500" /> Reporter & SLA
              </div>
              <p className="font-bold">{full.reporterName}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">{formatTimeAgo(full.reportedAt)} • {full.daysOpen}d open</p>
              <p className="text-[10px] text-slate-500 mt-0.5">{cat.emoji} {cat.label}</p>
            </div>
          </div>

          {/* Description */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/60 text-xs sm:text-sm leading-relaxed">
            {full.description}
          </div>

          {/* Quick Role Action Panel */}
          {isAuthenticated && canManage && (
            <div className="p-4 rounded-2xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/60 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => verifyMut.mutate(true)}
                  disabled={verifyMut.isPending}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold"
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> Verify Issue
                </button>
                <button
                  onClick={() => setShowResolveBox(!showResolveBox)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> Resolve (Govt / Community)
                </button>
                <button
                  type="button"
                  onClick={() => { onClose(); onUpdateStatus(full); }}
                  className="chrome-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                >
                  <Wrench className="w-3.5 h-3.5" /> Change Status
                </button>
              </div>

              {showResolveBox && (
                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      value={resSource}
                      onChange={(e) => setResSource(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
                    >
                      <option value="GOVERNMENT_RESOLVED">Resolved by Government Authority</option>
                      <option value="COMMUNITY_RESOLVED">Resolved by Community Group</option>
                    </select>
                    <input
                      value={resNotes}
                      onChange={(e) => setResNotes(e.target.value)}
                      placeholder="Completion details & verification note..."
                      className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                    />
                  </div>
                  <button
                    onClick={() => resolveMut.mutate()}
                    disabled={resolveMut.isPending}
                    className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    {resolveMut.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Confirm Resolution
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Photo Evidence Gallery */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-orange-500" /> Photo Evidence ({media.length})
              </h3>
              {isAuthenticated && (
                <div className="flex items-center gap-2">
                  <select
                    value={uploadType}
                    onChange={(e) => setUploadType(e.target.value)}
                    className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold"
                  >
                    <option value="BEFORE_PHOTO">Before Photo</option>
                    <option value="COMMUNITY_PROGRESS">Community Progress</option>
                    <option value="AFTER_RESOLUTION">After Resolution</option>
                  </select>
                  <label className="cursor-pointer px-3 py-1 rounded-lg bg-orange-500 text-white text-[11px] font-bold hover:bg-orange-600">
                    + Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) mediaMut.mutate({ file: f, mediaType: uploadType });
                      }}
                    />
                  </label>
                </div>
              )}
            </div>

            {media.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {media.map((m) => (
                  <div key={m.id} className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                    <img src={resolveMediaUrl(m.fileUrl)} alt={m.mediaType} className="w-full h-32 object-cover" />
                    <div className="p-2 text-[10px]">
                      <div className="font-bold text-slate-700 dark:text-slate-200">{m.mediaType.replace(/_/g, ' ')}</div>
                      <div className="text-slate-400 truncate">by {m.uploadedByName}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-400">
                No evidence photos uploaded yet. Upload before/after proof above.
              </div>
            )}
          </div>

          {/* Live Backend Audit Timeline */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-blue-500" /> Audit Progress Timeline ({timeline.length})
            </h3>
            {isLoading ? (
              <div className="h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
            ) : (
              <div className="space-y-2.5 border-l-2 border-blue-400/70 dark:border-blue-600/70 pl-4 ml-1.5">
                {timeline.map((t) => (
                  <div key={t.id} className="relative text-xs">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-600 absolute -left-[22px] top-1 ring-4 ring-white dark:ring-slate-900" />
                    <div className="flex flex-wrap items-center gap-2 font-bold">
                      <span>{t.actionType?.replace(/_/g, ' ') || t.status}</span>
                      <span className="text-[10px] font-mono text-slate-400 font-normal">
                        {new Date(t.timestamp).toLocaleString('en-IN')}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {t.actionByName} ({t.actionByRole})
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 mt-0.5">{t.notes}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Comments Thread (PostgreSQL persisted) */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5 text-emerald-500" /> Public Updates & Comments ({comments.length})
            </h3>
            <div className="space-y-2">
              {comments.map((c) => (
                <div key={c.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs">
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span className="font-bold">{c.authorName} <span className="text-[10px] font-normal text-slate-400">({c.authorRole})</span></span>
                    <span className="text-[10px] font-mono text-slate-400">{formatTimeAgo(c.createdAt)}</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">{c.content}</p>
                </div>
              ))}
            </div>

            {isAuthenticated && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (commentText.trim()) commentMut.mutate(commentText.trim());
                }}
                className="flex gap-2"
              >
                <input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Write an official update or citizen note..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                />
                <button
                  type="submit"
                  disabled={commentMut.isPending || !commentText.trim()}
                  className="chrome-btn-primary h-10 px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5" /> Post
                </button>
              </form>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
