import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Users2,
  Plus,
  HeartHandshake,
  CheckCircle2,
  Clock,
  ShieldCheck,
  MapPin,
  Loader2,
  X,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getCommunityGroupsApi,
  createCommunityGroupApi,
  getCommunityProjectsApi,
  adoptIssueApi,
  completeCommunityProjectApi,
} from '../api/community';
import { getAllIssuesApi } from '../api/issues';
import { getAllLocationsApi } from '../api/locations';
import { useAuth } from '../context/AuthContext';

export function CommunityHubView({ selectedLocation, showToast, onOpenAuth }) {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const [showGroupForm, setShowGroupForm] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [regNumber, setRegNumber] = useState('');
  const [desc, setDesc] = useState('');
  const [volunteers, setVolunteers] = useState(15);
  const [groupLocId, setGroupLocId] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState('');

  const { data: groups = [], isLoading: groupsLoading } = useQuery({
    queryKey: ['community-groups', selectedLocation?.id || null],
    queryFn: () => getCommunityGroupsApi(selectedLocation?.id || null),
  });

  const { data: projects = [] } = useQuery({
    queryKey: ['community-projects'],
    queryFn: getCommunityProjectsApi,
  });

  const { data: issues = [] } = useQuery({
    queryKey: ['issues', selectedLocation?.id || null],
    queryFn: () => getAllIssuesApi({ locationId: selectedLocation?.id || null }),
  });

  const { data: locations = [] } = useQuery({
    queryKey: ['all-locations'],
    queryFn: getAllLocationsApi,
  });

  const eligibleIssues = issues.filter((i) => i.slaEligibleForAdoption);

  const createGroupMut = useMutation({
    mutationFn: (payload) => createCommunityGroupApi(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['community-groups'] });
      showToast('Community group registered successfully!', 'success');
      setShowGroupForm(false);
      setGroupName('');
      setRegNumber('');
      setDesc('');
    },
    onError: (err) => showToast(err.message || 'Could not register group', 'error'),
  });

  const adoptMut = useMutation({
    mutationFn: ({ issueId, groupId }) =>
      adoptIssueApi(issueId, {
        groupId: Number(groupId),
        volunteerCount: 12,
        progressNotes: 'Adopted after SLA elapsed. Mobilizing neighborhood volunteers.',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['community-projects'] });
      queryClient.invalidateQueries({ queryKey: ['community-groups'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-dashboard'] });
      showToast('Issue adopted by community group!', 'success');
    },
    onError: (err) => showToast(err.message || 'Adoption failed', 'error'),
  });

  const completeMut = useMutation({
    mutationFn: (projectId) =>
      completeCommunityProjectApi(projectId, {
        progressNotes: 'Work completed by community volunteers and submitted for record.',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['issues'] });
      queryClient.invalidateQueries({ queryKey: ['community-projects'] });
      queryClient.invalidateQueries({ queryKey: ['community-groups'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['analytics-summary'] });
      showToast('Project marked Community-Resolved!', 'success');
    },
    onError: (err) => showToast(err.message || 'Could not complete project', 'error'),
  });

  const handleCreateGroup = (e) => {
    e.preventDefault();
    if (!isAuthenticated) { onOpenAuth(); return; }
    createGroupMut.mutate({
      name: groupName,
      registrationNumber: regNumber,
      description: desc,
      locationId: groupLocId ? Number(groupLocId) : selectedLocation?.id || null,
      activeVolunteers: Number(volunteers),
    });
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
            <Users2 className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Community Action & Adoption Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              When government SLA lapses (15+ days), verified citizen groups adopt and resolve issues with distinct attribution.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => (isAuthenticated ? setShowGroupForm(!showGroupForm) : onOpenAuth())}
          className="h-10 inline-flex items-center justify-center gap-1.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-all shrink-0 self-start sm:self-center cursor-pointer"
        >
          {showGroupForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showGroupForm ? 'Cancel' : 'Register Community Group'}</span>
        </button>
      </div>

      {/* Registration Form */}
      {showGroupForm && (
        <form
          onSubmit={handleCreateGroup}
          className="chrome-panel rounded-3xl p-5 sm:p-6 border-l-4 border-l-emerald-500 grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Group / NGO Name *
            </label>
            <input
              required
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="e.g. Green Odisha Volunteers"
              className="w-full h-10 px-3.5 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Registration Number
            </label>
            <input
              value={regNumber}
              onChange={(e) => setRegNumber(e.target.value)}
              placeholder="Optional society / NGO reg ID"
              className="w-full h-10 px-3.5 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Primary Location
            </label>
            <select
              value={groupLocId}
              onChange={(e) => setGroupLocId(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl text-xs text-slate-900 dark:text-white"
            >
              <option value="">All / Default</option>
              {locations.map((l) => (
                <option key={l.id} value={l.id}>{l.name}, {l.district} ({l.pinCode})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Active Volunteers
            </label>
            <input
              type="number"
              min="1"
              value={volunteers}
              onChange={(e) => setVolunteers(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl text-xs text-slate-900 dark:text-white num"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
              Mission & Focus Areas
            </label>
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Describe focus areas (e.g., school safety, cleanliness drives, solar lights)..."
              rows={2}
              className="w-full px-3.5 py-2.5 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              disabled={createGroupMut.isPending}
              className="h-10 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {createGroupMut.isPending && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Submit Registration</span>
            </button>
          </div>
        </form>
      )}

      {/* SLA-Eligible Issues Waiting for Adoption */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500 shrink-0" />
            <span>Issues Eligible for Community Adoption (15+ days open)</span>
          </h2>

          {groups.length > 0 && (
            <select
              value={selectedGroupId || groups[0]?.id || ''}
              onChange={(e) => setSelectedGroupId(e.target.value)}
              className="h-9 px-3 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-200 self-start sm:self-center"
            >
              {groups.map((g) => (
                <option key={g.id} value={g.id}>Adopt as: {g.name}</option>
              ))}
            </select>
          )}
        </div>

        {eligibleIssues.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {eligibleIssues.map((iss) => (
              <div
                key={iss.id}
                className="chrome-panel chrome-card-hover rounded-3xl p-5 border-l-4 border-l-amber-500 flex flex-col justify-between gap-4 h-full"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="num font-mono text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 border border-blue-200/70 dark:border-blue-800/70 px-2 py-0.5 rounded-md">
                      {iss.issueCode}
                    </span>
                    <span className="num px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/70">
                      Open {iss.daysOpen} days
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{iss.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">{iss.description}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 pt-1">
                    <MapPin className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                    <span>{iss.locationName}</span>
                  </p>
                </div>

                <button
                  type="button"
                  disabled={adoptMut.isPending || groups.length === 0}
                  onClick={() => {
                    if (!isAuthenticated) { onOpenAuth(); return; }
                    adoptMut.mutate({
                      issueId: iss.id,
                      groupId: selectedGroupId || groups[0]?.id,
                    });
                  }}
                  className="w-full h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>Adopt & Mobilize Volunteers</span>
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="chrome-panel p-8 rounded-3xl text-center text-xs text-slate-500 dark:text-slate-400">
            All active issues in this view are within the 15-day government SLA or already adopted.
          </div>
        )}
      </section>

      {/* Registered Groups + Adopted Projects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-3.5">
          <h2 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
            Registered Community Groups ({groups.length})
          </h2>
          {groupsLoading ? (
            <div className="h-36 rounded-3xl chrome-panel animate-pulse" />
          ) : (
            <div className="space-y-3.5">
              {groups.map((g) => (
                <div key={g.id} className="chrome-panel rounded-3xl p-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                        <span className="truncate">{g.name}</span>
                        {g.verified && <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {g.locationName} • Reg: {g.registrationNumber || 'Citizen Group'}
                      </p>
                    </div>
                    <span className="num px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/70 shrink-0">
                      {g.activeVolunteers} volunteers
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{g.description}</p>
                  <div className="num flex items-center gap-5 text-[11px] font-mono text-slate-500 dark:text-slate-400 pt-2.5 border-t border-slate-200/70 dark:border-slate-800/80">
                    <span>Adopted: <strong className="text-slate-800 dark:text-slate-200">{g.adoptedProjects}</strong></span>
                    <span>Completed: <strong className="text-emerald-600 dark:text-emerald-400">{g.completedProjects}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3.5">
          <h2 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
            Community Drives & Impact ({projects.length})
          </h2>
          <div className="space-y-3.5">
            {projects.map((p) => (
              <div key={p.id} className="chrome-panel rounded-3xl p-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="num font-mono text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    {p.issueCode}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      p.status === 'VERIFIED_COMPLETE'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/80 dark:border-blue-800/70'
                    }`}
                  >
                    {p.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{p.issueTitle}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {p.groupName} • {p.volunteerCount} volunteers • {p.locationName}
                </p>
                {p.progressNotes && <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{p.progressNotes}</p>}
                {p.status !== 'VERIFIED_COMPLETE' && (
                  <button
                    type="button"
                    disabled={completeMut.isPending}
                    onClick={() => (isAuthenticated ? completeMut.mutate(p.id) : onOpenAuth())}
                    className="mt-1 h-9 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Mark Community-Resolved</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
