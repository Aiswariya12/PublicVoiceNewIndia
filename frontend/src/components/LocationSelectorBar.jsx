import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  Search,
  Navigation,
  Loader2,
  X,
  Building2,
  CheckCircle2,
  Layers,
  AlertCircle,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { searchLocationsApi, findNearbyLocationsApi } from '../api/locations';

export function LocationSelectorBar({ selectedLocation, onSelectLocation, showToast }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [nearbyResults, setNearbyResults] = useState(null);

  const { data: searchResults = [], isFetching } = useQuery({
    queryKey: ['locations-search', query],
    queryFn: () => searchLocationsApi(query),
    enabled: open,
    staleTime: 30000,
  });

  const displayedList = nearbyResults ?? searchResults;

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      showToast('GPS geolocation is not supported by your browser.', 'error');
      return;
    }
    setGpsLoading(true);
    setOpen(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const nearby = await findNearbyLocationsApi(latitude, longitude, 500);
          setNearbyResults(nearby);
          if (nearby.length > 0) {
            showToast(`GPS detected near ${nearby[0].name} (${nearby[0].distanceKm} km away)`, 'success');
          } else {
            showToast('No registered locations found nearby.', 'info');
          }
        } catch (err) {
          showToast(err.message || 'Could not resolve GPS location', 'error');
        } finally {
          setGpsLoading(false);
        }
      },
      () => {
        setGpsLoading(false);
        showToast('Location permission denied. Please search by PIN code or city name.', 'info');
      },
      { timeout: 10000 }
    );
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        {/* Selected Location Hierarchy OR Search Prompt */}
        <div className="flex-1 min-w-0">
          {selectedLocation ? (
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 font-bold">
                    <Layers className="w-3 h-3" />
                    {selectedLocation.lgdCode || 'LGD Verified'}
                  </span>
                  {selectedLocation.state && <span>{selectedLocation.state}</span>}
                  {selectedLocation.district && <span>› {selectedLocation.district}</span>}
                  {selectedLocation.block && <span>› {selectedLocation.block}</span>}
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-1">
                  <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-orange-500 shrink-0" />
                    <span>{selectedLocation.name}</span>
                  </h2>
                  <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                    PIN {selectedLocation.pinCode}
                  </span>
                  {selectedLocation.matchedAlias && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
                      Alias “{selectedLocation.matchedAlias}” → Canonical
                    </span>
                  )}
                </div>
                {selectedLocation.administrationLabel && (
                  <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="w-3 h-3" />
                      {selectedLocation.administrationLabel}
                    </span>
                    {selectedLocation.tenurePeriod && <span>• Tenure: {selectedLocation.tenurePeriod}</span>}
                    {selectedLocation.recordsVerified ? (
                      <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3 h-3" /> Documented
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-semibold">
                        <AlertCircle className="w-3 h-3" /> Partial record
                      </span>
                    )}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onSelectLocation(null)}
                className="shrink-0 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold flex items-center gap-1 transition-colors"
                title="Show All India"
              >
                <X className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">All India</span>
              </button>
            </div>
          ) : (
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onFocus={() => { setOpen(true); setNearbyResults(null); }}
                onChange={(e) => { setQuery(e.target.value); setOpen(true); setNearbyResults(null); }}
                placeholder="Select canonical location by PIN, city, village, or alias (try 'Berhampur' or '760001')..."
                className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-orange-500/40"
              />
              {isFetching && (
                <Loader2 className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-orange-500 animate-spin" />
              )}
            </div>
          )}
        </div>

        {/* GPS & Change Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleDetectGps}
            disabled={gpsLoading}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-xs font-bold transition-all disabled:opacity-60"
          >
            {gpsLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
            <span>Use GPS</span>
          </button>

          {selectedLocation && (
            <button
              type="button"
              onClick={() => { setOpen(!open); setNearbyResults(null); }}
              className="px-3.5 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              Change
            </button>
          )}
        </div>
      </div>

      {/* Dropdown Canonical Results */}
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 overflow-hidden"
        >
          <div className="px-3.5 py-2 flex items-center justify-between border-b border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-500 dark:text-slate-400">
            <span>
              {nearbyResults ? 'Nearest GPS-Matched Locations' : 'Official Canonical Locations (Duplicate-Free LGD)'}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-white"
            >
              Close
            </button>
          </div>
          <div className="max-h-60 overflow-y-auto divide-y divide-slate-200/70 dark:divide-slate-700/70">
            {displayedList.length > 0 ? (
              displayedList.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    onSelectLocation(loc);
                    setOpen(false);
                    setQuery('');
                    setNearbyResults(null);
                  }}
                  className="w-full text-left px-4 py-2.5 hover:bg-white dark:hover:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 transition-colors"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <MapPin className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                      <span className="font-bold text-slate-900 dark:text-white">{loc.name}</span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {loc.block ? `${loc.block}, ` : ''}{loc.district}{loc.state ? `, ${loc.state}` : ''}
                      </span>
                      {loc.matchedAlias && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                          matched “{loc.matchedAlias}”
                        </span>
                      )}
                    </div>
                    {loc.aliases?.length > 0 && (
                      <div className="text-[10px] text-slate-400 mt-0.5 pl-5">
                        Aliases: {loc.aliases.join(', ')}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 pl-5 sm:pl-0 shrink-0">
                    {loc.distanceKm != null && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                        {loc.distanceKm} km
                      </span>
                    )}
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      {loc.pinCode}
                    </span>
                  </div>
                </button>
              ))
            ) : (
              <div className="p-4 text-center text-xs text-slate-400">
                No matching canonical location. Try “Berhampur”, “Delhi”, “Bengaluru”, or PIN “760001”.
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
