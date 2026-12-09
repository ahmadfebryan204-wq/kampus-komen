import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Radio, ChevronRight } from 'lucide-react';
import { useCampusStore } from '../../store/useCampusStore';

export default function LiveActivityTicker() {
  const liveActivities = useCampusStore((s) => s.liveActivities);
  const tickerIndex = useCampusStore((s) => s.tickerIndex);
  const advanceTicker = useCampusStore((s) => s.advanceTicker);
  const setActiveTab = useCampusStore((s) => s.setActiveTab);

  useEffect(() => {
    const interval = setInterval(() => {
      advanceTicker();
    }, 3600);
    return () => clearInterval(interval);
  }, [advanceTicker]);

  const current = liveActivities[tickerIndex] || liveActivities[0];
  if (!current) return null;

  const isMadingEvent = current.action.toLowerCase().includes('mading');

  return (
    <div
      aria-label="Notifikasi Aktivitas Warga Live"
      className="comic-card-sm bg-slate-900 text-white px-3 sm:px-4 py-2 flex items-center justify-between gap-2 overflow-hidden"
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <span className="inline-flex items-center gap-1 bg-emerald-400 text-slate-900 text-[10px] font-black uppercase px-2 py-0.5 rounded-full shrink-0">
          <Radio className="w-3 h-3 animate-pulse" strokeWidth={2.8} />
          LIVE FEED
        </span>

        <div className="relative min-w-0 flex-1 h-5 flex items-center overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.button
              key={`${current.id}-${tickerIndex}`}
              type="button"
              onClick={() => setActiveTab(isMadingEvent ? 'mading' : 'misi')}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
              className="flex items-center gap-1.5 text-left text-xs font-bold truncate w-full hover:text-yellow-300 transition-colors"
            >
              <span className="shrink-0">{current.emoji}</span>
              <span className="font-extrabold text-yellow-300 shrink-0">
                {current.user}
              </span>
              <span
                style={{ backgroundColor: current.color }}
                className="hidden sm:inline-block text-[9px] font-black uppercase text-white px-1.5 py-0.2 rounded border border-white/30 shrink-0"
              >
                {current.faculty}
              </span>
              <span className="text-slate-100 truncate">{current.action}</span>
            </motion.button>
          </AnimatePresence>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setActiveTab(isMadingEvent ? 'mading' : 'misi')}
        className="text-[11px] font-extrabold text-yellow-300 inline-flex items-center gap-0.5 shrink-0 hover:underline"
      >
        <span className="hidden sm:inline">Ikut Aksi</span>
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
