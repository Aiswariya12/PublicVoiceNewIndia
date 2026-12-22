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
    : issue.status === 'VERIFIED' ? '48%'
    : issue.status === 'REJECTED' ? '100%'
    : '22%';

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
      exit={{ opacity: 0, scale: 0.96 }}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-shadow"
    >
      {/* Card Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-linear-to-tr from-amber-500 via-orange-500 to-emerald-500 p-0.5 shrink-0">
            <div className="w-full h-full rounded-full bg-white dark:bg-slate-900 flex items-center justify-center font-black text-xs text-slate-800 dark:text-white">
              {issue.reporterName?.charAt(0) || 'C'}
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-sm truncate">{issue.reporterName}</span>
              <span className="text-[10px] font-mono text-orange-600 dark:text-orange-400 font-bold shrink-0">
                {issue.issueCode}
              </span>
            </div>
            <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 truncate">
              <MapPin className="w-3 h-3 text-orange-500 shrink-0" />
              <span className="truncate">{issue.locationName}</span>
              <span>•</span>
              <span className="shrink-0">{formatTimeAgo(issue.reportedAt)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 ${stat.color}`}>
            <stat.icon className="w-3 h-3" />
            <span className="hidden sm:inline">{stat.label}</span>
          </span>
          <button
            onClick={() => onSelect(issue)}
            className="p-1.5 rounded-full text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Inspect Full Record & Timeline"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Visual Media or Poster Area */}
      <div
        onClick={() => onSelect(issue)}
        className={`relative cursor-pointer overflow-hidden ${issue.beforePhotoUrl ? 'bg-slate-900' : `bg-linear-to-br ${cat.gradient} p-5`}`}
      >
        {issue.beforePhotoUrl ? (
          <div className="relative">
            <img src={resolveMediaUrl(issue.beforePhotoUrl)} alt={issue.title} className="w-full h-64 object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-black/75 via-black/15 to-transparent p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold border backdrop-blur-md ${cat.tagBg}`}>
                  {cat.emoji} {cat.label}
                </span>
                {issue.afterPhotoUrl && (
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-600 text-white flex items-center gap-1">
                    <Camera className="w-3 h-3" /> Before & After
                  </span>
                )}
              </div>
              <h2 className="text-lg sm:text-xl font-black text-white leading-snug drop-shadow">{issue.title}</h2>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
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
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white flex items-center gap-1">
                    <Clock className="w-3 h-3" /> Adoptable ({issue.daysOpen}d)
                  </span>
                )}
              </div>
            </div>

            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white leading-snug">
              {issue.title}
            </h2>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200/50 dark:border-slate-800/60 text-[11px]">
              <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 font-medium">
                <Building2 className="w-3.5 h-3.5 text-blue-500" />
                {issue.departmentName || 'General Municipal'}
              </span>
              <ResolutionBadge source={issue.resolutionSource} compact />
              {!issue.resolutionSource || issue.resolutionSource === 'PENDING' ? (
                issue.adoptedByGroupName && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    <Users2 className="w-3 h-3" /> {issue.adoptedByGroupName}
                  </span>
                )
              ) : null}
            </div>
          </div>
        )}
      </div>

      {/* Action Bar */}
      <div className="px-4 pt-3 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <motion.button
            whileTap={{ scale: 1.2 }}
            onClick={handleSupport}
            className="flex items-center gap-1.5 text-xs font-bold"
          >
            <Heart
              className={`w-5.5 h-5.5 transition-colors ${
                issue.supportedByMe ? 'text-red-500 fill-red-500' : 'text-slate-700 dark:text-slate-200 hover:text-red-500'
              }`}
            />
            <span>{issue.supportCount ?? 0}</span>
          </motion.button>

          <button
            onClick={() => onSelect(issue)}
            className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-blue-500"
          >
            <MessageCircle className="w-5.5 h-5.5" />
            <span>{issue.commentCount ?? 0}</span>
          </button>

          <button onClick={handleShare} className="text-slate-700 dark:text-slate-200 hover:text-orange-500" title="Copy Tracking Link">
            <Send className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          {issue.aiSuspiciousFlag && (
            <span className="px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 text-[10px] font-bold flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Flagged
            </span>
          )}
          {canManageStatus && (
            <button
              onClick={() => onUpdateStatus(issue)}
              className="px-2.5 py-1 rounded-xl text-xs font-bold bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-300 border border-orange-200 dark:border-orange-800 hover:bg-orange-100 flex items-center gap-1"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Update</span>
            </button>
          )}
        </div>
      </div>

      {/* Caption, Timeline Progress & Live Comment Input */}
      <div className="px-4 pb-4 space-y-2.5 text-xs sm:text-sm">
        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
          {isExpanded ? issue.description : `${issue.description?.slice(0, 140) || ''}${issue.description?.length > 140 ? '...' : ''}`}
          {issue.description?.length > 140 && (
            <button onClick={() => setIsExpanded(!isExpanded)} className="ml-1 text-slate-400 font-semibold text-xs">
              {isExpanded ? 'less' : 'more'}
            </button>
          )}
        </p>

        {/* Mini Progress Bar */}
        <div>
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div className={`h-full transition-all duration-500 ${progressColor}`} style={{ width: progressPct }} />
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
            <span>Reported</span>
            <span>Verified</span>
            <span>In Progress</span>
            <span>{issue.resolutionSource === 'COMMUNITY_RESOLVED' ? 'Community Fixed' : 'Govt Fixed'}</span>
          </div>
        </div>

        {/* Add Backend Comment */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!isAuthenticated) { onRequireAuth?.(); return; }
            if (commentInput.trim()) commentMut.mutate(commentInput.trim());
          }}
          className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800"
        >
          <input
            type="text"
            value={commentInput}
            onChange={(e) => setCommentInput(e.target.value)}
            placeholder={isAuthenticated ? 'Add a verified update or comment...' : 'Sign in to comment...'}
            className="flex-1 text-xs bg-transparent text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden py-1"
          />
          {commentInput.trim() && (
            <button type="submit" disabled={commentMut.isPending} className="text-xs font-bold text-orange-600 dark:text-orange-400">
              Post
            </button>
          )}
        </form>
      </div>
    </motion.article>
  );
}
