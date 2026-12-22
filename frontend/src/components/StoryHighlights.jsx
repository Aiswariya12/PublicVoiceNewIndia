import React from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

const STORIES = [
  { id: 'ALL', name: 'All Issues', emoji: '🇮🇳', gradient: 'from-orange-500 via-amber-500 to-emerald-500' },
  { id: 'ROAD', name: 'Roads', emoji: '🛣️', gradient: 'from-amber-500 to-orange-600' },
  { id: 'DRAINAGE', name: 'Drainage', emoji: '🚰', gradient: 'from-cyan-500 to-teal-600' },
  { id: 'SCHOOL_SAFETY', name: 'Schools', emoji: '🏫', gradient: 'from-rose-500 to-red-600' },
  { id: 'WATER', name: 'Water', emoji: '💧', gradient: 'from-blue-500 to-cyan-500' },
  { id: 'GARBAGE', name: 'Garbage', emoji: '🗑️', gradient: 'from-emerald-500 to-teal-600' },
  { id: 'STREETLIGHT', name: 'Lights', emoji: '💡', gradient: 'from-yellow-400 to-amber-500' },
  { id: 'RESOLVED', name: 'Resolved', emoji: '🏆', gradient: 'from-green-500 to-emerald-600' },
  { id: 'OTHER', name: 'Other', emoji: '🏛️', gradient: 'from-purple-500 to-indigo-600' },
];

export function StoryHighlights({ activeCategory, onSelectCategory, onOpenCreateModal }) {
  return (
    <div className="w-full bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-3.5 px-4 sm:px-6 shadow-xs">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3.5 sm:gap-5 overflow-x-auto pb-1 scrollbar-none select-none">
          <motion.button
            whileTap={{ scale: 0.94 }}
            onClick={onOpenCreateModal}
            className="flex flex-col items-center gap-1 shrink-0"
          >
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-dashed border-orange-400 flex items-center justify-center bg-slate-50 dark:bg-slate-800">
              <Plus className="w-5 h-5 text-orange-500" />
            </div>
            <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">Report</span>
          </motion.button>

          {STORIES.map((story) => {
            const isSelected = story.id === 'ALL' ? !activeCategory : activeCategory === story.id;
            return (
              <motion.button
                key={story.id}
                whileTap={{ scale: 0.94 }}
                onClick={() => onSelectCategory(story.id === 'ALL' ? '' : story.id)}
                className="flex flex-col items-center gap-1 shrink-0"
              >
                <div
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full p-0.75 transition-all ${
                    isSelected
                      ? `bg-linear-to-tr ${story.gradient} ring-2 ring-orange-500 ring-offset-2 dark:ring-offset-slate-900 shadow-md`
                      : 'chrome-ring'
                  }`}
                >
                  <div className="w-full h-full rounded-full bg-white dark:bg-slate-900 p-0.5 flex items-center justify-center">
                    <div className="w-full h-full rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-xl sm:text-2xl">
                      {story.emoji}
                    </div>
                  </div>
                </div>
                <span className={`text-[11px] font-semibold ${isSelected ? 'text-orange-600 dark:text-orange-400 font-bold' : 'text-slate-700 dark:text-slate-300'}`}>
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
