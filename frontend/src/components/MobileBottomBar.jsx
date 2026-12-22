import React from 'react';
import { motion } from 'framer-motion';
import { Home, Radio, PlusSquare, Users2, BarChart2 } from 'lucide-react';

export function MobileBottomBar({ activeTab, setActiveTab, onOpenCreateModal, liveConnected }) {
  const itemClass = (id) =>
    `flex flex-col items-center justify-center w-14 h-12 rounded-xl transition-all ${
      activeTab === id ? 'text-orange-600 dark:text-orange-400 font-bold' : 'text-slate-500 dark:text-slate-400'
    }`;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 md:hidden shadow-lg">
      <div className="flex items-center justify-around h-16 px-1">
        <button onClick={() => setActiveTab('feed')} className={itemClass('feed')}>
          <Home className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Feed</span>
        </button>

        <button onClick={() => setActiveTab('live')} className={itemClass('live')}>
          <div className="relative">
            <Radio className="w-5 h-5" />
            <span className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ${liveConnected ? 'bg-emerald-500' : 'bg-amber-400'}`} />
          </div>
          <span className="text-[10px] mt-0.5">Live</span>
        </button>

        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={onOpenCreateModal}
          className="chrome-btn-primary flex items-center justify-center w-11 h-11 rounded-2xl"
          title="Report Civic Issue"
        >
          <PlusSquare className="w-5 h-5" />
        </motion.button>

        <button onClick={() => setActiveTab('community')} className={itemClass('community')}>
          <Users2 className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Community</span>
        </button>

        <button onClick={() => setActiveTab('analytics')} className={itemClass('analytics')}>
          <BarChart2 className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Analytics</span>
        </button>
      </div>
    </nav>
  );
}
