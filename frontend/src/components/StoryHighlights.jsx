import React from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

const STORIES = [
  { id: 'ALL', name: 'All Issues', emoji: '🇮🇳', ring: 'from-blue-600 via-sky-500 to-emerald-500' },
  { id: 'ROAD', name: 'Roads', emoji: '🛣️', ring: 'from-amber-500 to-orange-500' },
  { id: 'DRAINAGE', name: 'Drainage', emoji: '🚰', ring: 'from-teal-500 to-cyan-500' },
  { id: 'SCHOOL_SAFETY', name: 'Schools', emoji: '🏫', ring: 'from-rose-500 to-pink-600' },
  { id: 'WATER', name: 'Water', emoji: '💧', ring: 'from-sky-500 to-blue-600' },
  { id: 'GARBAGE', name: 'Sanitation', emoji: '🗑️', ring: 'from-emerald-500 to-teal-600' },
  { id: 'STREETLIGHT', name: 'Lights', emoji: '💡', ring: 'from-amber-400 to-yellow-500' },
  { id: 'RESOLVED', name: 'Resolved', emoji: '🏆', ring: 'from-emerald-500 to-green-600' },
  { id: 'OTHER', name: 'Other', emoji: '🏛️', ring: 'from-indigo-500 to-blue-600' },
];

export function StoryHighlights({ activeCategory, onSelectCategory, onOpenCreateModal }) {
  return (
    <div className="w-full chrome-strip">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-start gap-4 sm:gap-5 lg:justify-between overflow-x-auto pt-1 pb-1 scrollbar-none select-none">
          <motion.button
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={onOpenCreateModal}
            className="flex flex-col items-center gap-1.5 shrink-0 w-16 cursor-pointer group"
          >
            <div className="w-14 h-14 rounded-full border-2 border-dashed border-blue-500/70 dark:border-blue-400/70 flex items-center justify-center bg-blue-50/70 dark:bg-blue-950/30 group-hover:bg-blue-100/80 dark:group-hover:bg-blue-900/40 transition-colors">
              <Plus className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 text-center leading-tight">
              Report
            </span>
          </motion.button>

          {STORIES.map((story) => {
            const isSelected = story.id === 'ALL' ? !activeCategory : activeCategory === story.id;
            return (
              <motion.button
                key={story.id}
                whileTap={{ scale: 0.94 }}
                type="button"
                onClick={() => onSelectCategory(story.id === 'ALL' ? '' : story.id)}
                className="flex flex-col items-center gap-1.5 shrink-0 w-16 cursor-pointer"
              >
                <div
                  className={`w-14 h-14 rounded-full p-[2.5px] transition-all ${
                    isSelected
                      ? `bg-linear-to-tr ${story.ring} ring-2 ring-blue-500/70 ring-offset-2 ring-offset-slate-100 dark:ring-offset-slate-900 shadow-md`
                      : 'chrome-ring opacity-90 hover:opacity-100'
                  }`}
                >
                  <div className="w-full h-full rounded-full bg-white dark:bg-slate-900 p-[2px] flex items-center justify-center">
                    <div className="w-full h-full rounded-full bg-slate-50 dark:bg-slate-800/90 flex items-center justify-center text-xl">
                      {story.emoji}
                    </div>
                  </div>
                </div>
                <span
                  className={`text-[11px] text-center leading-tight truncate w-full ${
                    isSelected
                      ? 'text-blue-700 dark:text-blue-300 font-bold'
                      : 'text-slate-600 dark:text-slate-400 font-medium'
                  }`}
                >
                  {story.name}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
