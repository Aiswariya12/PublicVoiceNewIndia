import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import {
  X, Send, MapPin, Search, AlertCircle, Sparkles, Loader2, Navigation, Camera, AlertTriangle,
} from 'lucide-react';
import { createIssueApi, uploadIssueMediaApi, analyzeIssueDraftApi } from '../api/issues';
import { searchLocationsApi, findNearbyLocationsApi } from '../api/locations';
import { CATEGORY_STYLES } from '../utils/civicConfig';

const CATEGORY_KEYS = ['ROAD', 'WATER', 'GARBAGE', 'STREETLIGHT', 'DRAINAGE', 'SCHOOL_SAFETY', 'OTHER'];

export function CreateIssueModal({ isOpen, onClose, showToast, defaultLocation }) {
  const queryClient = useQueryClient();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('ROAD');
  const [priority, setPriority] = useState('MEDIUM');
  const [locSearch, setLocSearch] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(defaultLocation || null);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [coords, setCoords] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const { data: locations = [], isLoading: locLoading } = useQuery({
    queryKey: ['locations-search', locSearch],
    queryFn: () => searchLocationsApi(locSearch),
    enabled: isOpen,
    staleTime: 30000,
  });

  // Live AI category/priority/duplicate check as citizen types
  const trimmedTitle = title.trim();
  useEffect(() => {
    if (!isOpen || trimmedTitle.length < 5) {
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      analyzeIssueDraftApi({
        title: trimmedTitle,
        description: description.trim(),
        locationId: selectedLocation?.id || null,
      })
        .then((res) => { if (!controller.signal.aborted) setAiResult(res); })
        .catch(() => { if (!controller.signal.aborted) setAiResult(null); });
    }, 450);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [isOpen, trimmedTitle, description, selectedLocation]);

  const visibleAiResult = trimmedTitle.length >= 5 ? aiResult : null;

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const created = await createIssueApi(data);
      if (photoFile && created?.id) {
        await uploadIssueMediaApi(created.id, photoFile, 'BEFORE_PHOTO').catch(() => {
          showToast('Issue logged, but photo upload failed.', 'info');
        });
      }
      return created;
    },
    onSuccess: (newIssue) => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-summary'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-historical'] });
      showToast(`Issue logged! Tracking ID: ${newIssue?.issueCode || '#' + newIssue?.id}`, 'success');
      resetAndClose();
    },
    onError: (err) => setErrorMsg(err.message || 'Failed to submit grievance'),
  });

  const resetAndClose = () => {
    setTitle('');
    setDescription('');
    setCategory('ROAD');
    setPriority('MEDIUM');
    setSelectedLocation(defaultLocation || null);
    setLocSearch('');
    setPhotoFile(null);
    setPhotoPreview(null);
    setCoords(null);
    setAiResult(null);
    setErrorMsg('');
    onClose();
  };

  if (!isOpen) return null;

  const handleGpsDetect = () => {
    if (!navigator.geolocation) {
      showToast('GPS not supported in this browser.', 'error');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ latitude, longitude });
        try {
          const nearby = await findNearbyLocationsApi(latitude, longitude, 500);
          if (nearby.length > 0) {
            setSelectedLocation(nearby[0]);
            showToast(`GPS matched ${nearby[0].name} (${nearby[0].distanceKm} km)`, 'success');
          }
        } catch (err) {
          showToast(err.message || 'GPS lookup failed', 'error');
        } finally {
          setGpsLoading(false);
        }
      },
      () => {
        setGpsLoading(false);
        showToast('Unable to access GPS. Please pick a location manually.', 'info');
      }
    );
  };

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setPhotoFile(f);
    setPhotoPreview(URL.createObjectURL(f));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!title.trim() || title.length < 5) {
      setErrorMsg('Please enter a descriptive headline (at least 5 characters).');
      return;
    }
    if (!description.trim() || description.length < 10) {
      setErrorMsg('Please enter a detailed description with landmarks (at least 10 characters).');
      return;
    }
    if (!selectedLocation) {
      setErrorMsg('Please select an official canonical location (or use GPS).');
      return;
    }

    createMutation.mutate({
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      locationId: selectedLocation.id,
      latitude: coords?.latitude ?? selectedLocation.latitude,
      longitude: coords?.longitude ?? selectedLocation.longitude,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={resetAndClose}
        className="fixed inset-0 bg-slate-900/60 dark:bg-black/80 backdrop-blur-sm"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 16 }}
        className="chrome-panel relative w-full max-w-2xl max-h-[92vh] flex flex-col rounded-3xl z-10 overflow-hidden"
      >
        <div className="p-5 border-b border-slate-200/70 dark:border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-800/70 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                Report a Civic Issue
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Canonical location • AI duplicate check • Live department routing
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="w-8 h-8 inline-flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-4 text-slate-900 dark:text-slate-100">
          {errorMsg && (
            <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 uppercase tracking-wider">
              Issue Headline *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Cracked roof slab in Govt School Room 3"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-orange-500/40"
              maxLength={140}
            />
          </div>

          {/* Live AI Triage Suggestion / Duplicate Warning */}
          {visibleAiResult && (
            <div className="space-y-2">
              <div className="p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 text-xs flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-indigo-800 dark:text-indigo-200">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>
                    AI suggests <strong>{CATEGORY_STYLES[visibleAiResult.suggestedCategory]?.label}</strong> • Priority{' '}
                    <strong>{visibleAiResult.suggestedPriority}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setCategory(visibleAiResult.suggestedCategory);
                    setPriority(visibleAiResult.suggestedPriority);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-[10px] font-bold hover:bg-indigo-700"
                >
                  Apply Suggestion
                </button>
              </div>

              {visibleAiResult.duplicateWarning && (
                <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{visibleAiResult.duplicateWarning}</span>
                </div>
              )}
            </div>
          )}

          {/* Category + Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                Category *
              </label>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORY_KEYS.map((key) => {
                  const meta = CATEGORY_STYLES[key];
                  const active = category === key;
                  return (
                    <button
                      type="button"
                      key={key}
                      onClick={() => setCategory(key)}
                      className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                          : 'bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-300'
                      }`}
                    >
                      {meta.emoji} {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical / Hazard</option>
              </select>
            </div>
          </div>

          {/* Canonical Location Search + GPS */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Official Location (Duplicate-Free LGD) *
              </label>
              <button
                type="button"
                onClick={handleGpsDetect}
                disabled={gpsLoading}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline"
              >
                {gpsLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Navigation className="w-3 h-3" />}
                Detect GPS
              </button>
            </div>

            {selectedLocation ? (
              <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-700 text-xs">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <div>
                    <span className="font-bold">{selectedLocation.name}</span>
                    <span className="ml-1.5 opacity-80">
                      {selectedLocation.block ? `${selectedLocation.block}, ` : ''}
                      {selectedLocation.district} — {selectedLocation.pinCode}
                    </span>
                  </div>
                </div>
                <button type="button" onClick={() => setSelectedLocation(null)} className="text-xs font-bold underline text-slate-600 dark:text-slate-300">
                  Change
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                  <input
                    type="text"
                    value={locSearch}
                    onChange={(e) => setLocSearch(e.target.value)}
                    placeholder="Search PIN, village, city, or alias (e.g. Berhampur → Brahmapur)..."
                    className="w-full h-10 pl-10 pr-9 rounded-xl text-xs"
                  />
                  {locLoading && <Loader2 className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-blue-600" />}
                </div>
                <div className="max-h-36 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-800">
                  {locations.map((loc) => (
                    <button
                      type="button"
                      key={loc.id}
                      onClick={() => setSelectedLocation(loc)}
                      className="w-full text-left px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between text-xs"
                    >
                      <span>
                        <strong>{loc.name}</strong> ({loc.district})
                        {loc.matchedAlias && <span className="ml-1.5 text-[10px] text-emerald-600 font-bold">alias: {loc.matchedAlias}</span>}
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">{loc.pinCode}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 uppercase tracking-wider">
              Description & Landmark *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe exact spot, hazard level, and duration..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-hidden focus:ring-2 focus:ring-orange-500/40"
              maxLength={1500}
            />
          </div>

          {/* Before Photo Evidence */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
              Before Photo Evidence (optional)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-dashed border-slate-300 dark:border-slate-600 text-xs font-bold hover:border-orange-400">
                <Camera className="w-4 h-4 text-orange-500" />
                <span>{photoFile ? 'Change Photo' : 'Upload Photo'}</span>
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
              {photoPreview && (
                <div className="relative">
                  <img src={photoPreview} alt="preview" className="w-16 h-16 object-cover rounded-xl border border-slate-200 dark:border-slate-700" />
                  <button
                    type="button"
                    onClick={() => { setPhotoFile(null); setPhotoPreview(null); }}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200/70 dark:border-slate-800/80 flex items-center justify-end gap-2.5">
            <button type="button" onClick={resetAndClose} className="chrome-btn-metal h-10 px-4 rounded-xl text-xs font-bold cursor-pointer">
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="chrome-btn-primary h-10 inline-flex items-center gap-2 px-5 rounded-xl font-bold text-xs cursor-pointer disabled:opacity-50"
            >
              {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{createMutation.isPending ? 'Submitting...' : 'Submit Grievance'}</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
