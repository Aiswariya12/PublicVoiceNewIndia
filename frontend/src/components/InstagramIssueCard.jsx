import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Heart, MessageCircle, Send, MoreHorizontal, MapPin, Wrench, Building2, Users2,
  AlertTriangle, Clock, Camera,
} from 'lucide-react';
import { toggleSupportApi, addCommentApi } from '../api/issues';
import { useAuth } from '../context/AuthContext';
import { CATEGORY_STYLES, STATUS_CONFIG, PRIORITY_STYLES, ResolutionBadge, formatTimeAgo } from '../utils/civicConfig';
import { resolveMediaUrl } from '../config/env';

export function InstagramIssueCard({ issue, onSelect, onUpdateStatus, showToast, onRequireAuth }) {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const [commentInput, setCommentInput] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  const cat = CATEGORY_STYLES[issue.category] || CATEGORY_STYLES.OTHER;
  const stat = STATUS_CONFIG[issue.status] || STATUS_CONFIG.PENDING;
  const canManageStatus = ['OFFICER', 'VERIFIER', 'ADMIN', 'COMMUNITY'].includes(user?.role);

  const supportMut = useMutation({
    mutationFn: () => toggleSupportApi(issue.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
    },
    onError: (err) => showToast(err.message || 'Sign in to support issues', 'info'),
  });

  const commentMut = useMutation({
    mutationFn: (text) => addCommentApi(issue.id, text),
    onSuccess: () => {
      setCommentInput('');
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['issue-detail', issue.id] });
      showToast('Update posted to public record!', 'success');
    },
    onError: (err) => showToast(err.message || 'Could not post comment', 'error'),
  });

  const handleSupport = () => {
    if (!isAuthenticated) {
      onRequireAuth?.();
      return;
    }
    supportMut.mutate();
  };

  const handleShare = () => {
    navigator.clipboard.writeText(`${window.location.origin}/?track=${issue.issueCode}`);
    showToast(`Copied tracking ID ${issue.issueCode}!`, 'info');
  };

  const progressPct =
    issue.status === 'RESOLVED' ? '100%'
    : issue.status === 'IN_PROGRESS' ? '72%'
    : issue.status === 'VERIFIED' ? '45%'
    : issue.status === 'REJECTED' ? '100%'
    : '18%';

  const progressColor =
    issue.status === 'RESOLVED'
      ? issue.resolutionSource === 'COMMUNITY_RESOLVED' ? 'bg-emerald-500' : 'bg-blue-600'
      : issue.status === 'IN_PROGRESS' ? 'bg-indigo-500'
      : issue.status === 'VERIFIED' ? 'bg-sky-500'
      : issue.status === 'REJECTED' ? 'bg-rose-500'
      : 'bg-amber-500';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className="rounded-3xl overflow-hidden"
    >
      {/* Card Header */}
      <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200/70 dark:border-slate-800/80">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-600 via-sky-500 to-emerald-500 p-[2px] shrink-0">
            <div className="w-full h-full rounded-full bg-white dark:bg-slate-900 flex items-center justify-center font-extrabold text-xs text-slate-800 dark:text-white">
              {issue.reporterName?.charAt(0) || 'C'}
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-slate-900 dark:text-white truncate">{issue.reporterName}</span>
              <span className="num text-[10px] font-mono font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 border border-blue-200/70 dark:border-blue-800/70 px-1.5 py-0.5 rounded shrink-0">
                {issue.issueCode}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              <MapPin className="w-3 h-3 text-blue-600 dark:text-blue-400 shrink-0" />
              <span className="truncate">{issue.locationName}</span>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <span className="shrink-0">{formatTimeAgo(issue.reportedAt)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 whitespace-nowrap ${stat.color}`}>
            <stat.icon className="w-3 h-3 shrink-0" />
            <span className="hidden sm:inline">{stat.label}</span>
          </span>
          <button
            type="button"
            onClick={() => onSelect(issue)}
            className="w-8 h-8 inline-flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Inspect Full Record & Timeline"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Visual Media or Poster Area */}
      <div
        onClick={() => onSelect(issue)}
        className={`relative cursor-pointer overflow-hidden ${
          issue.beforePhotoUrl
            ? 'bg-slate-900'
            : `bg-linear-to-br ${cat.gradient} px-5 py-5 border-b border-slate-200/50 dark:border-slate-800/60`
        }`}
      >
        {issue.beforePhotoUrl ? (
          <div className="relative">
            <img src={resolveMediaUrl(issue.beforePhotoUrl)} alt={issue.title} className="w-full h-72 object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-slate-950/85 via-slate-950/20 to-transparent p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border backdrop-blur-md ${cat.tagBg}`}>
                  {cat.emoji} {cat.label}
                </span>
                {issue.afterPhotoUrl && (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-600 text-white inline-flex items-center gap-1 shadow-sm">
                    <Camera className="w-3 h-3" /> Before & After
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white leading-snug tracking-tight drop-shadow">
                {issue.title}
              </h2>
            </div>
          </div>
        ) : (
          <div className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${cat.tagBg}`}>
                {cat.emoji} {cat.label}
              </span>
              <div className="flex items-center gap-1.5">
                {issue.priority && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${PRIORITY_STYLES[issue.priority] || ''}`}>
                    {issue.priority}
                  </span>
                )}
                {issue.slaEligibleForAdoption && (
                  <span className="num px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Adoptable ({issue.daysOpen}d)
                  </span>
                )}
              </div>
            </div>

            <h2 className="text-lg sm:text-[20px] font-extrabold text-slate-900 dark:text-white leading-snug tracking-tight">
              {issue.title}
            </h2>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200/60 dark:border-slate-700/50 text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 font-medium">
                <Building2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>{issue.departmentName || 'General Municipal'}</span>
              </span>
              <div className="flex items-center gap-2">
                <ResolutionBadge source={issue.resolutionSource} compact />
                {(!issue.resolutionSource || issue.resolutionSource === 'PENDING') && issue.adoptedByGroupName && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    <Users2 className="w-3.5 h-3.5" /> {issue.adoptedByGroupName}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Action Bar */}
      <div className="px-5 pt-3.5 pb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-5">
          <motion.button
            whileTap={{ scale: 1.15 }}
            type="button"
            onClick={handleSupport}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-rose-500 transition-colors cursor-pointer"
          >
            <Heart
              className={`w-[19px] h-[19px] transition-colors ${
                issue.supportedByMe ? 'text-rose-500 fill-rose-500' : ''
              }`}
            />
            <span className="num">{issue.supportCount ?? 0}</span>
          </motion.button>

          <button
            type="button"
            onClick={() => onSelect(issue)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
          >
            <MessageCircle className="w-[19px] h-[19px]" />
            <span className="num">{issue.commentCount ?? 0}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
            title="Copy Tracking Link"
          >
            <Send className="w-[18px] h-[18px]" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {issue.aiSuspiciousFlag && (
            <span className="px-2 py-0.5 rounded-md bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200/80 dark:border-rose-800/70 text-[10px] font-bold inline-flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Flagged
            </span>
          )}
          {canManageStatus && (
            <button
              type="button"
              onClick={() => onUpdateStatus(issue)}
              className="h-8 px-3 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/80 hover:bg-blue-100 dark:hover:bg-blue-900/50 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Update</span>
            </button>
          )}
        </div>
      </div>

      {/* Caption, Timeline Progress & Live Comment Input */}
      <div className="px-5 pb-5 space-y-3.5 text-xs sm:text-sm">
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
          {isExpanded ? issue.description : `${issue.description?.slice(0, 155) || ''}${issue.description?.length > 155 ? '...' : ''}`}
          {issue.description?.length > 155 && (
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="ml-1.5 text-blue-600 dark:text-blue-400 font-semibold text-xs hover:underline cursor-pointer"
            >
              {isExpanded ? 'Show less' : 'Read more'}
            </button>
          )}
        </p>

        {/* Progress Bar */}
        <div className="pt-0.5">
          <div className="w-full bg-slate-200/80 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div className={`h-full rounded-full transition-all duration-500 ${progressColor}`} style={{ width: progressPct }} />
          </div>
          <div className="grid grid-cols-4 text-[10px] text-slate-400 dark:text-slate-500 mt-1.5 font-mono">
            <span className="text-left">Reported</span>
            <span className="text-center">Verified</span>
            <span className="text-center">In Progress</span>
            <span className="text-right">
              {issue.resolutionSource === 'COMMUNITY_RESOLVED' ? 'Community' : 'Resolved'}
            </span>
          </div>
        </div>

        {/* Inline Comment Pill */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isAuthenticated) { onRequireAuth?.(); return; }
            if (commentInput.trim()) commentMut.mutate(commentInput.trim());
          }}
          className="flex items-center gap-2 pt-3 border-t border-slate-200/70 dark:border-slate-800/80"
        >
          <input
            type="text"
            data-plain="true"
            value={commentInput}
            onChange={(e) => setCommentInput(e.target.value)}
            placeholder={isAuthenticated ? 'Add a verified update or public comment...' : 'Sign in to post a comment...'}
            className="flex-1 h-9 px-3.5 rounded-xl text-xs bg-slate-100/80 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:border-blue-500 transition-colors"
          />
          {commentInput.trim() && (
            <button
              type="submit"
              disabled={commentMut.isPending}
              className="chrome-btn-primary h-9 px-3.5 rounded-xl text-xs font-bold shrink-0 cursor-pointer disabled:opacity-50"
            >
              Post
            </button>
          )}
        </form>
      </div>
    </motion.article>
  );
}
