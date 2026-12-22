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
  ISSUE_REPORTED: { icon: Radio, color: 'text-orange-500 bg-orange-50 dark:bg-orange-950/40' },
  ISSUE_VERIFIED: { icon: ShieldCheck, color: 'text-sky-500 bg-sky-50 dark:bg-sky-950/40' },
  STATUS_CHANGED: { icon: Wrench, color: 'text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40' },
  ISSUE_RESOLVED: { icon: CheckCircle2, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40' },
  COMMUNITY_ADOPTED: { icon: Users2, color: 'text-teal-500 bg-teal-50 dark:bg-teal-950/40' },
  MEDIA_UPLOADED: { icon: Camera, color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/40' },
  COMMENT_ADDED: { icon: MessageCircle, color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/40' },
};

// Map India lat (6°–36°N) & lng (68°–97°E) to SVG viewBox (0..100, 0..100)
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Radio className="w-6 h-6 text-emerald-500" />
            <span>Live Civic Issue Tracker</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time SSE event stream, reference ID lookup, and interactive India issue pin map
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl text-xs font-bold border ${
            liveConnected
              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
              : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
          }`}
        >
          <span className="relative flex h-2.5 w-2.5">
            {liveConnected && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            )}
            <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${liveConnected ? 'bg-emerald-500' : 'bg-amber-500'}`} />
          </span>
          <span>{liveConnected ? 'Live Stream Connected' : 'Reconnecting Stream...'}</span>
        </div>
      </div>

      {/* Reference ID Lookup Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-4">
        <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              placeholder="Track by Issue Reference ID (e.g. PV-2026-0001 or numeric ID)..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-orange-500/40 font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={trackLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold shadow-xs transition-all disabled:opacity-60"
          >
            {trackLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
            <span>Track Live Status</span>
          </button>
        </form>

        {/* Quick Reference Suggestions */}
        {issues.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-slate-400 font-semibold">Quick lookup:</span>
            {issues.slice(0, 5).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRefInput(item.issueCode)}
                className="px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono hover:bg-orange-100 dark:hover:bg-orange-950/40 hover:text-orange-600 transition-colors"
              >
                {item.issueCode}
              </button>
            ))}
          </div>
        )}

        {trackError && (
          <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{trackError}</span>
          </div>
        )}

        {tracked && (
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-orange-100 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300">
                    {tracked.issue.issueCode}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${STATUS_CONFIG[tracked.issue.status]?.color || 'bg-slate-500 text-white'}`}>
                    {STATUS_CONFIG[tracked.issue.status]?.label || tracked.issue.status}
                  </span>
                  <ResolutionBadge source={tracked.issue.resolutionSource} compact />
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white mt-1.5">
                  {tracked.issue.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-orange-500" />
                  {tracked.issue.locationName}
                  {tracked.issue.departmentName && ` • ${tracked.issue.departmentName}`}
                </p>
              </div>
              <button
                onClick={() => onSelectIssue(tracked.issue)}
                className="shrink-0 px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold"
              >
                Open Full Record
              </button>
            </div>

            {/* Live Timeline Steps */}
            <div className="space-y-2 border-l-2 border-orange-300 dark:border-orange-700 pl-4 ml-1.5">
              {tracked.timeline.map((t) => (
                <div key={t.id} className="relative text-xs">
                  <span className="w-2.5 h-2.5 rounded-full bg-orange-500 absolute -left-[22px] top-1 ring-4 ring-slate-50 dark:ring-slate-800" />
                  <div className="flex flex-wrap items-center gap-2 font-semibold text-slate-800 dark:text-slate-100">
                    <span>{t.actionType?.replace('_', ' ') || t.status}</span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {new Date(t.timestamp).toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                      {t.actionByName} ({t.actionByRole})
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 mt-0.5">{t.notes}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Split Grid: Interactive India Issue Pin Map + Live SSE Event Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Coordinate Issue Map */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-orange-500" />
                Live Geo-Tagged Civic Issue Map
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Click any pin to inspect live status, department, and open in OpenStreetMap
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-[10px] font-bold">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-500" />Pending</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />In Progress</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-blue-500" />Govt Fixed</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />Community</span>
            </div>
          </div>

          <div className="relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-linear-to-b from-sky-50 via-slate-50 to-emerald-50/40 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 overflow-hidden aspect-4/3">
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {/* Subtle lat/lng grid lines */}
              {[20, 40, 60, 80].map((v) => (
                <g key={v} opacity="0.25">
                  <line x1={v} y1="0" x2={v} y2="100" stroke="#64748b" strokeWidth="0.2" strokeDasharray="1,1" />
                  <line x1="0" y1={v} x2="100" y2={v} stroke="#64748b" strokeWidth="0.2" strokeDasharray="1,1" />
                </g>
              ))}
              {/* Stylized India silhouette contour */}
              <path
                d="M 27 8 L 36 10 L 42 18 L 52 24 L 68 27 L 82 25 L 88 32 L 77 42 L 66 44 L 62 54 L 54 66 L 47 78 L 41 92 L 36 86 L 31 72 L 24 58 L 16 46 L 12 36 L 20 29 L 25 20 Z"
                fill="currentColor"
                className="text-orange-100/70 dark:text-slate-800/80"
                stroke="#f97316"
                strokeOpacity="0.35"
                strokeWidth="0.6"
              />
              {/* Geo-located issue pins */}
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
                      r={isSelected ? 2.4 : 1.7}
                      fill={pinColor}
                      stroke="#ffffff"
                      strokeWidth="0.6"
                    />
                  </g>
                );
              })}
            </svg>

            {selectedPin && (
              <div className="absolute bottom-3 left-3 right-3 p-3.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono font-bold text-orange-600 dark:text-orange-400">{selectedPin.issueCode}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${STATUS_CONFIG[selectedPin.status]?.badgeSoft}`}>
                      {STATUS_CONFIG[selectedPin.status]?.label}
                    </span>
                  </div>
                  <p className="font-bold text-slate-900 dark:text-white truncate mt-0.5">{selectedPin.title}</p>
                  <p className="text-[11px] text-slate-500 truncate">{selectedPin.locationName}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${selectedPin.latitude}&mlon=${selectedPin.longitude}#map=14/${selectedPin.latitude}/${selectedPin.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold hover:bg-slate-200"
                  >
                    <ExternalLink className="w-3 h-3" />
                    OSM
                  </a>
                  <button
                    onClick={() => onSelectIssue(selectedPin)}
                    className="px-3 py-1.5 rounded-xl bg-orange-500 text-white font-bold hover:bg-orange-600"
                  >
                    Details
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live SSE Event Feed */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-emerald-500" />
              Real-Time Activity Stream
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
              {liveEvents.length} events
            </span>
          </div>

          <div className="flex-1 overflow-y-auto max-h-96 space-y-2.5 pr-1">
            {liveEvents.length > 0 ? (
              liveEvents.map((ev) => {
                const meta = EVENT_ICONS[ev.type] || EVENT_ICONS.STATUS_CHANGED;
                const Icon = meta.icon;
                return (
                  <div
                    key={ev.id}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 flex items-start gap-3"
                  >
                    <div className={`p-2 rounded-xl shrink-0 ${meta.color}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1 text-xs">
                      <p className="font-semibold text-slate-800 dark:text-slate-100 leading-snug">
                        {ev.message}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400 mt-1 font-mono">
                        <span>{ev.actorName}</span>
                        <span>•</span>
                        <span>{formatTimeAgo(ev.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="py-12 text-center text-xs text-slate-400 space-y-2">
                <Clock className="w-7 h-7 mx-auto opacity-50" />
                <p>Waiting for live civic updates...</p>
                <p className="text-[11px]">
                  Report, verify, comment, upload proof, or resolve any issue to watch it stream here instantaneously!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
