import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  Search,
  MapPin,
  Radio,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Wrench,
  Users2,
  MessageCircle,
  Camera,
  ExternalLink,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { trackIssueByCodeApi, getAllIssuesApi } from '../api/issues';
import { STATUS_CONFIG, formatTimeAgo, ResolutionBadge } from '../utils/civicConfig';

const EVENT_ICONS = {
  ISSUE_REPORTED: { icon: Radio, color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 border border-blue-200/70 dark:border-blue-800/70' },
  ISSUE_VERIFIED: { icon: ShieldCheck, color: 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/50 border border-sky-200/70 dark:border-sky-800/70' },
  STATUS_CHANGED: { icon: Wrench, color: 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/70 dark:border-indigo-800/70' },
  ISSUE_RESOLVED: { icon: CheckCircle2, color: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-800/70' },
  COMMUNITY_ADOPTED: { icon: Users2, color: 'text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/50 border border-teal-200/70 dark:border-teal-800/70' },
  MEDIA_UPLOADED: { icon: Camera, color: 'text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700' },
  COMMENT_ADDED: { icon: MessageCircle, color: 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 border border-blue-200/70 dark:border-blue-800/70' },
};

function projectIndia(lat, lng) {
  const x = ((lng - 67) / (98 - 67)) * 88 + 6;
  const y = ((36 - lat) / (36 - 6)) * 86 + 7;
  return { x: Math.max(6, Math.min(94, x)), y: Math.max(7, Math.min(93, y)) };
}

export function LiveTrackerView({ liveConnected, liveEvents, onSelectIssue }) {
  const [refInput, setRefInput] = useState('');
  const [tracked, setTracked] = useState(null);
  const [trackLoading, setTrackLoading] = useState(false);
  const [trackError, setTrackError] = useState('');
  const [selectedPin, setSelectedPin] = useState(null);

  const { data: issues = [] } = useQuery({
    queryKey: ['issues', null],
    queryFn: () => getAllIssuesApi({}),
  });

  const geoIssues = issues.filter((i) => i.latitude != null && i.longitude != null);

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!refInput.trim()) return;
    setTrackLoading(true);
    setTrackError('');
    setTracked(null);
    try {
      const detail = await trackIssueByCodeApi(refInput);
      setTracked(detail);
    } catch (err) {
      setTrackError(err.message || 'No matching issue found.');
    } finally {
      setTrackLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-5">
        <div className="flex items-start gap-3">
          <span className="p-2.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200/80 dark:border-emerald-800/70 shrink-0">
            <Radio className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Live Civic Issue Tracker
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Real-time SSE event stream, reference ID lookup, and interactive India pin map
            </p>
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-xl text-xs font-bold border shrink-0 self-start sm:self-center ${
            liveConnected
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70'
              : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/70'
          }`}
        >
          <span className="relative flex h-2 w-2">
            {liveConnected && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            )}
            <span className={`relative inline-flex rounded-full h-2 w-2 ${liveConnected ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          </span>
          <span>{liveConnected ? 'Live Stream Connected' : 'Reconnecting...'}</span>
        </div>
      </div>

      {/* Reference ID Lookup Bar */}
      <div className="chrome-panel rounded-3xl p-5 sm:p-6 space-y-4">
        <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              placeholder="Track by Issue Reference ID (e.g. PV-2026-0001 or numeric ID)..."
              className="w-full h-11 pl-10 pr-4 rounded-2xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={trackLoading}
            className="chrome-btn-primary h-11 inline-flex items-center justify-center gap-2 px-5 rounded-2xl text-xs font-bold shrink-0 cursor-pointer disabled:opacity-60"
          >
            {trackLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
            <span>Track Live Status</span>
          </button>
        </form>

        {issues.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="text-slate-500 dark:text-slate-400 font-semibold">Quick lookup:</span>
            {issues.slice(0, 5).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRefInput(item.issueCode)}
                className="num px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-mono font-semibold hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-700 dark:hover:text-blue-300 hover:border-blue-200 transition-colors cursor-pointer"
              >
                {item.issueCode}
              </button>
            ))}
          </div>
        )}

        {trackError && (
          <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{trackError}</span>
          </div>
        )}

        {tracked && (
          <div className="rounded-2xl bg-slate-50/90 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/70 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="num font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/70">
                    {tracked.issue.issueCode}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${STATUS_CONFIG[tracked.issue.status]?.color || 'bg-slate-600 text-white'}`}>
                    {STATUS_CONFIG[tracked.issue.status]?.label || tracked.issue.status}
                  </span>
                  <ResolutionBadge source={tracked.issue.resolutionSource} compact />
                </div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  {tracked.issue.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span>{tracked.issue.locationName}</span>
                  {tracked.issue.departmentName && <span>• {tracked.issue.departmentName}</span>}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onSelectIssue(tracked.issue)}
                className="chrome-btn-metal shrink-0 h-9 px-3.5 rounded-xl text-xs font-bold cursor-pointer"
              >
                Open Full Record
              </button>
            </div>

            <div className="space-y-3 border-l-2 border-blue-400/70 dark:border-blue-600/70 pl-4 ml-1.5">
              {tracked.timeline.map((t) => (
                <div key={t.id} className="relative text-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-600 absolute -left-[22px] top-1 ring-4 ring-slate-50 dark:ring-slate-800" />
                  <div className="flex flex-wrap items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
                    <span>{t.actionType?.replace(/_/g, ' ') || t.status}</span>
                    <span className="num text-[10px] font-mono text-slate-400 font-normal">
                      {new Date(t.timestamp).toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold">
                      {t.actionByName} ({t.actionByRole})
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">{t.notes}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Coordinate Issue Map */}
        <div className="lg:col-span-7 chrome-panel rounded-3xl p-5 sm:p-6 flex flex-col space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Geo-Tagged Civic Issue Map</span>
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Select any pin to inspect live status or open coordinates in OpenStreetMap
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-[10px] font-bold text-slate-600 dark:text-slate-300">
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" />Pending</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />In Progress</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-600" />Govt</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />Community</span>
            </div>
          </div>

          <div className="relative flex-1 min-h-[340px] rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-linear-to-b from-sky-50/90 via-slate-50 to-blue-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 overflow-hidden">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {[20, 40, 60, 80].map((v) => (
                <g key={v} opacity="0.22">
                  <line x1={v} y1="0" x2={v} y2="100" stroke="#64748b" strokeWidth="0.2" strokeDasharray="1,1" />
                  <line x1="0" y1={v} x2="100" y2={v} stroke="#64748b" strokeWidth="0.2" strokeDasharray="1,1" />
                </g>
              ))}
              <path
                d="M 27 8 L 36 10 L 42 18 L 52 24 L 68 27 L 82 25 L 88 32 L 77 42 L 66 44 L 62 54 L 54 66 L 47 78 L 41 92 L 36 86 L 31 72 L 24 58 L 16 46 L 12 36 L 20 29 L 25 20 Z"
                fill="currentColor"
                className="text-blue-100/80 dark:text-slate-800/80"
                stroke="#2563eb"
                strokeOpacity="0.35"
                strokeWidth="0.55"
              />
              {geoIssues.map((iss) => {
                const { x, y } = projectIndia(iss.latitude, iss.longitude);
                const pinColor =
                  iss.status === 'RESOLVED'
                    ? iss.resolutionSource === 'COMMUNITY_RESOLVED'
                      ? '#10b981'
                      : '#2563eb'
                    : iss.status === 'IN_PROGRESS'
                    ? '#4f46e5'
                    : '#f59e0b';
                const isSelected = selectedPin?.id === iss.id;
                return (
                  <g
                    key={iss.id}
                    transform={`translate(${x}, ${y})`}
                    onClick={() => setSelectedPin(iss)}
                    className="cursor-pointer"
                  >
                    {iss.status !== 'RESOLVED' && (
                      <circle r={isSelected ? 4.2 : 3.2} fill={pinColor} opacity="0.25">
                        <animate attributeName="r" values="2.2;4.5;2.2" dur="2.2s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <circle
                      r={isSelected ? 2.5 : 1.75}
                      fill={pinColor}
                      stroke="#ffffff"
                      strokeWidth="0.6"
                    />
                  </g>
                );
              })}
            </svg>

            {selectedPin && (
              <div className="chrome-panel absolute bottom-3 left-3 right-3 p-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="num font-mono font-bold text-blue-700 dark:text-blue-300">{selectedPin.issueCode}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${STATUS_CONFIG[selectedPin.status]?.badgeSoft}`}>
                      {STATUS_CONFIG[selectedPin.status]?.label}
                    </span>
                  </div>
                  <p className="font-bold text-slate-900 dark:text-white truncate mt-1">{selectedPin.title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{selectedPin.locationName}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${selectedPin.latitude}&mlon=${selectedPin.longitude}#map=14/${selectedPin.latitude}/${selectedPin.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="chrome-btn-metal h-8 inline-flex items-center gap-1 px-3 rounded-xl font-semibold"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>OSM</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onSelectIssue(selectedPin)}
                    className="chrome-btn-primary h-8 px-3.5 rounded-xl font-bold cursor-pointer"
                  >
                    Details
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live SSE Event Feed */}
        <div className="lg:col-span-5 chrome-panel rounded-3xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Real-Time Activity Stream</span>
            </h2>
            <span className="num text-[10px] font-mono font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-700/70">
              {liveEvents.length} events
            </span>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[420px] space-y-2.5 pr-1">
            {liveEvents.length > 0 ? (
              liveEvents.map((ev) => {
                const meta = EVENT_ICONS[ev.type] || EVENT_ICONS.STATUS_CHANGED;
                const Icon = meta.icon;
                return (
                  <div
                    key={ev.id}
                    className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-slate-800/45 border border-slate-200/70 dark:border-slate-700/60 flex items-start gap-3"
                  >
                    <div className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center ${meta.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1 text-xs">
                      <p className="font-semibold text-slate-800 dark:text-slate-100 leading-snug">
                        {ev.message}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400 mt-1 font-mono">
                        <span>{ev.actorName}</span>
                        <span>•</span>
                        <span>{formatTimeAgo(ev.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-16 text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
                <Clock className="w-8 h-8 mx-auto opacity-45" />
                <p className="font-semibold">Waiting for live civic updates...</p>
                <p className="text-[11px] max-w-xs mx-auto leading-relaxed">
                  Report, verify, comment, upload proof, or resolve any issue to see it stream here in real time.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
