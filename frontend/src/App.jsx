import React, { useState, useMemo, useEffect } from 'react';
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusSquare, Inbox, AlertCircle } from 'lucide-react';

import { AuthProvider, useAuth } from './context/AuthContext';
import { getAllIssuesApi } from './api/issues';
import { getRecentLiveEventsApi, subscribeLiveStream } from './api/live';
import { Navbar } from './components/Navbar';
import { LocationSelectorBar } from './components/LocationSelectorBar';
import { StoryHighlights } from './components/StoryHighlights';
import { StatsSummary } from './components/StatsSummary';
import { IssueFilterBar } from './components/IssueFilterBar';
import { InstagramIssueCard } from './components/InstagramIssueCard';
import { RightSidebar } from './components/RightSidebar';
import { MobileBottomBar } from './components/MobileBottomBar';
import { CreateIssueModal } from './components/CreateIssueModal';
import { StatusUpdateModal } from './components/StatusUpdateModal';
import { IssueDetailModal } from './components/IssueDetailModal';
import { AuthModal } from './components/AuthModal';
import { AnalyticsView } from './components/AnalyticsView';
import { LiveTrackerView } from './components/LiveTrackerView';
import { CommunityHubView } from './components/CommunityHubView';
import { ToastContainer } from './components/Toast';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 15,
      refetchOnWindowFocus: false,
      retry: 3,
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 5000),
    },
  },
});

function CivicPortalContent() {
  const { isAuthenticated } = useAuth();
  const qc = useQueryClient();

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('pvi_theme');
    if (saved) return saved;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });
  const isDark = theme === 'dark';

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    localStorage.setItem('pvi_theme', next);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme === 'dark' ? 'dark' : 'light';
  }, [theme]);

  // Navigation & Global Location State
  const [activeTab, setActiveTab] = useState('feed'); // feed | live | community | analytics
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [selectedIssueForDetail, setSelectedIssueForDetail] = useState(null);
  const [selectedIssueForStatus, setSelectedIssueForStatus] = useState(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSource, setSelectedSource] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('desc');

  // Toasts
  const [toasts, setToasts] = useState([]);
  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4500);
  };
  const removeToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  // Real-time SSE Live Tracking Stream
  const [liveConnected, setLiveConnected] = useState(false);
  const [liveEvents, setLiveEvents] = useState([]);

  useEffect(() => {
    getRecentLiveEventsApi()
      .then((res) => {
        if (Array.isArray(res?.events)) setLiveEvents(res.events);
      })
      .catch(() => {});

    const unsubscribe = subscribeLiveStream(
      (event) => {
        setLiveEvents((prev) => [event, ...prev].slice(0, 30));
        qc.invalidateQueries({ queryKey: ['issues'] });
        qc.invalidateQueries({ queryKey: ['analytics-summary'] });
        qc.invalidateQueries({ queryKey: ['analytics-dashboard'] });
        qc.invalidateQueries({ queryKey: ['analytics-historical'] });
        qc.invalidateQueries({ queryKey: ['community-projects'] });
        qc.invalidateQueries({ queryKey: ['community-groups'] });
        qc.invalidateQueries({ queryKey: ['departments'] });
        if (event?.issueId) {
          qc.invalidateQueries({ queryKey: ['issue-detail', event.issueId] });
        }
        showToast(`Live: ${event.message}`, 'info');
      },
      (connected) => setLiveConnected(connected)
    );
    return unsubscribe;
  }, [qc]);

  // Backend Issues Query (publicly readable transparency feed!)
  const {
    data: issues = [],
    isLoading: isIssuesLoading,
    error: issuesError,
    refetch: refetchIssues,
  } = useQuery({
    queryKey: ['issues', selectedLocation?.id || null],
    queryFn: () => getAllIssuesApi({ locationId: selectedLocation?.id || null }),
  });

  const filteredIssues = useMemo(() => {
    return issues
      .filter((issue) => {
        if (selectedStatus !== 'ALL' && issue.status !== selectedStatus) return false;
        if (selectedCategory) {
          if (selectedCategory === 'RESOLVED') {
            if (issue.status !== 'RESOLVED') return false;
          } else if (issue.category !== selectedCategory) return false;
        }
        if (selectedSource !== 'ALL' && issue.resolutionSource !== selectedSource) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const hit =
            issue.title?.toLowerCase().includes(q) ||
            issue.description?.toLowerCase().includes(q) ||
            issue.issueCode?.toLowerCase().includes(q) ||
            issue.locationName?.toLowerCase().includes(q) ||
            issue.departmentName?.toLowerCase().includes(q) ||
            issue.reporterName?.toLowerCase().includes(q);
          if (!hit) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const da = new Date(a.reportedAt || 0).getTime();
        const db = new Date(b.reportedAt || 0).getTime();
        return sortOrder === 'desc' ? db - da : da - db;
      });
  }, [issues, selectedStatus, selectedCategory, selectedSource, searchQuery, sortOrder]);

  const handleOpenCreate = () => {
    if (!isAuthenticated) {
      setIsAuthModalOpen(true);
      showToast('Please sign in to report a civic issue.', 'info');
      return;
    }
    setIsCreateModalOpen(true);
  };

  return (
    <div className="chrome-app-shell min-h-screen flex flex-col text-slate-900 dark:text-slate-100 transition-colors">
      <div className="relative z-10 flex-1 flex flex-col">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenCreateModal={handleOpenCreate}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        isDark={isDark}
        toggleTheme={toggleTheme}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        liveConnected={liveConnected}
        showToast={showToast}
      />

      {activeTab === 'feed' && (
        <StoryHighlights
          activeCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onOpenCreateModal={handleOpenCreate}
        />
      )}

      {/* Global Canonical Location Selector */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <LocationSelectorBar
          selectedLocation={selectedLocation}
          onSelectLocation={(loc) => setSelectedLocation(loc)}
          showToast={showToast}
        />
      </div>

      <main className="flex-1 w-full pb-24 md:pb-14">
        <AnimatePresence mode="wait">
          {activeTab === 'feed' && (
            <motion.div
              key="feed"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row items-stretch lg:items-start justify-between gap-6 lg:gap-8"
            >
              <div className="flex-1 min-w-0 space-y-6">
                <StatsSummary selectedLocation={selectedLocation} />

                <IssueFilterBar
                  selectedStatus={selectedStatus}
                  setSelectedStatus={setSelectedStatus}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  selectedSource={selectedSource}
                  setSelectedSource={setSelectedSource}
                  sortOrder={sortOrder}
                  setSortOrder={setSortOrder}
                  totalCount={issues.length}
                  filteredCount={filteredIssues.length}
                />

                {issuesError && (
                  <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{issuesError.message}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => refetchIssues()}
                      className="shrink-0 h-7 px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] cursor-pointer"
                    >
                      Retry
                    </button>
                  </div>
                )}

                {isIssuesLoading ? (
                  <div className="space-y-5">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-60 rounded-3xl chrome-panel animate-pulse" />
                    ))}
                  </div>
                ) : filteredIssues.length > 0 ? (
                  <div className="space-y-5">
                    <AnimatePresence>
                      {filteredIssues.map((issue) => (
                        <InstagramIssueCard
                          key={issue.id}
                          issue={issue}
                          onSelect={setSelectedIssueForDetail}
                          onUpdateStatus={setSelectedIssueForStatus}
                          showToast={showToast}
                          onRequireAuth={() => setIsAuthModalOpen(true)}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                ) : (
                  <div className="chrome-panel text-center py-16 px-6 rounded-3xl">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-800/70 flex items-center justify-center mx-auto mb-3.5">
                      <Inbox className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">No matching civic issues</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">Try clearing your filters or switching to All India.</p>
                    <button
                      type="button"
                      onClick={handleOpenCreate}
                      className="chrome-btn-primary inline-flex items-center gap-1.5 h-10 px-4 rounded-xl text-xs font-bold cursor-pointer"
                    >
                      <PlusSquare className="w-4 h-4" />
                      <span>Report Issue</span>
                    </button>
                  </div>
                )}
              </div>

              <RightSidebar
                selectedLocation={selectedLocation}
                onOpenCreateModal={handleOpenCreate}
                onOpenLiveTab={() => setActiveTab('live')}
                liveEvents={liveEvents}
                showToast={showToast}
              />
            </motion.div>
          )}

          {activeTab === 'live' && (
            <LiveTrackerView
              key="live"
              liveConnected={liveConnected}
              liveEvents={liveEvents}
              onSelectIssue={setSelectedIssueForDetail}
            />
          )}

          {activeTab === 'community' && (
            <CommunityHubView
              key="community"
              selectedLocation={selectedLocation}
              showToast={showToast}
              onOpenAuth={() => setIsAuthModalOpen(true)}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView key="analytics" selectedLocation={selectedLocation} />
          )}
        </AnimatePresence>
      </main>

      <MobileBottomBar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenCreateModal={handleOpenCreate}
        liveConnected={liveConnected}
      />

      <AnimatePresence>
        {isCreateModalOpen && (
          <CreateIssueModal
            isOpen={isCreateModalOpen}
            onClose={() => setIsCreateModalOpen(false)}
            showToast={showToast}
            defaultLocation={selectedLocation}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedIssueForStatus && (
          <StatusUpdateModal
            issue={selectedIssueForStatus}
            isOpen={!!selectedIssueForStatus}
            onClose={() => setSelectedIssueForStatus(null)}
            showToast={showToast}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedIssueForDetail && (
          <IssueDetailModal
            issue={selectedIssueForDetail}
            isOpen={!!selectedIssueForDetail}
            onClose={() => setSelectedIssueForDetail(null)}
            onUpdateStatus={(issue) => {
              setSelectedIssueForDetail(null);
              setSelectedIssueForStatus(issue);
            }}
            showToast={showToast}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isAuthModalOpen && (
          <AuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            showToast={showToast}
          />
        )}
      </AnimatePresence>

      <ToastContainer toasts={toasts} removeToast={removeToast} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CivicPortalContent />
      </AuthProvider>
    </QueryClientProvider>
  );
}
