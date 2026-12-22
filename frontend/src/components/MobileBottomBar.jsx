import React from 'react';
import { motion } from 'framer-motion';
import { Home, Radio, PlusSquare, Users2, BarChart2 } from 'lucide-react';

export function MobileBottomBar({ activeTab, setActiveTab, onOpenCreateModal, liveConnected }) {
  const itemClass = (id) =>
    `flex flex-col items-center justify-center w-16 h-12 rounded-xl transition-all cursor-pointer ${
      activeTab === id
        ? 'text-blue-700 dark:text-blue-400 font-bold bg-blue-50/80 dark:bg-blue-950/40'
        : 'text-slate-500 dark:text-slate-400 font-medium'
    }`;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t md:hidden pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around h-16 px-2">
        <button type="button" onClick={() => setActiveTab('feed')} className={itemClass('feed')}>
          <Home className="w-5 h-5" />
          <span className="text-[10px] mt-0.5 leading-none">Feed</span>
        </button>

        <button type="button" onClick={() => setActiveTab('live')} className={itemClass('live')}>
          <div className="relative">
            <Radio className="w-5 h-5" />
            <span className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ring-2 ring-white dark:ring-slate-900 ${liveConnected ? 'bg-emerald-500' : 'bg-amber-400'}`} />
          </div>
          <span className="text-[10px] mt-0.5 leading-none">Live</span>
        </button>

        <motion.button
          whileTap={{ scale: 0.92 }}
          type="button"
          onClick={onOpenCreateModal}
          className="chrome-btn-primary flex items-center justify-center w-12 h-12 rounded-2xl cursor-pointer shrink-0"
          title="Report Civic Issue"
        >
          <PlusSquare className="w-5 h-5" />
        </motion.button>

        <button type="button" onClick={() => setActiveTab('community')} className={itemClass('community')}>
          <Users2 className="w-5 h-5" />
          <span className="text-[10px] mt-0.5 leading-none">Community</span>
        </button>

        <button type="button" onClick={() => setActiveTab('analytics')} className={itemClass('analytics')}>
          <BarChart2 className="w-5 h-5" />
          <span className="text-[10px] mt-0.5 leading-none">Analytics</span>
        </button>
      </div>
    </nav>
  );
}
