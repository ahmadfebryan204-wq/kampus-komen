import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, StickyNote, Sparkles, IdCard, Heart } from 'lucide-react';
import { FACULTIES } from '../services/dataService';
import { useCampus } from '../context/CampusContext';

const TYPE_META = {
  vote: { icon: Flame, bg: '#FB7185', iconColor: '#FFFFFF' },
  mading: { icon: StickyNote, bg: '#FACC15', iconColor: '#1E293B' },
  boost: { icon: Sparkles, bg: '#34D399', iconColor: '#1E293B' },
  ktm: { icon: IdCard, bg: '#38BDF8', iconColor: '#1E293B' },
  like: { icon: Heart, bg: '#FBCFE8', iconColor: '#BE123C' },
};

export default function LiveTicker() {
  const {
    liveActivities,
    latestActivityTrigger,
    activeTab,
    isAdminRoute,
    isCinematic,
  } = useCampus();

  const [index, setIndex] = useState(0);

  // Immediately jump to the newest real user event when one is triggered!
  useEffect(() => {
    if (latestActivityTrigger > 0) {
      setIndex(0);
    }
  }, [latestActivityTrigger]);

  // Cycle smoothly every 5.5 seconds (Blueprint: 5-7 detik)
  useEffect(() => {
    if (!liveActivities.length) return;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % liveActivities.length);
    }, 5500);
    return () => clearInterval(id);
  }, [liveActivities.length]);

  // Show under TopHeader on Map & Voting pages (per STEP 5 Blueprint)
  const visible =
    !isAdminRoute &&
    !isCinematic &&
    (activeTab === 'map' || activeTab === 'mission');

  if (!visible || !liveActivities.length) return null;

  const item = liveActivities[index % liveActivities.length];
  const meta = TYPE_META[item.type] || TYPE_META.vote;
  const Icon = meta.icon;
  const fac = FACULTIES.find((f) => f.id === item.facultyId);

  return (
    <div
      aria-label="Live Activity Ticker"
      className="max-w-6xl w-full mx-auto px-3 sm:px-5 pt-2.5"
    >
      <div className="bg-white border-2 border-[#1E293B] rounded-2xl px-3 py-2 shadow-[2.5px_2.5px_0px_#1E293B] flex items-center justify-between gap-2 overflow-hidden min-h-[42px]">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span className="inline-flex items-center gap-1 bg-[#ECFDF5] text-[#065F46] border border-[#1E293B] text-[9.5px] font-black uppercase px-2 py-0.5 rounded-full shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-ping" />
            LIVE
          </span>

          <div className="relative flex-1 min-w-0 h-5 sm:h-6 flex items-center overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28 }}
                className="flex items-center gap-1.5 min-w-0 w-full"
              >
                <span
                  style={{ backgroundColor: meta.bg, color: meta.iconColor }}
                  className="w-5 h-5 rounded-md border border-[#1E293B] flex items-center justify-center shrink-0"
                >
                  <Icon className="w-3 h-3" strokeWidth={2.7} />
                </span>

                <p className="text-[11px] sm:text-xs font-bold text-[#1E293B] truncate">
                  <span className="font-black">{item.username}</span>{' '}
                  {fac && (
                    <span
                      style={{ backgroundColor: fac.lightBg }}
                      className="hidden sm:inline-block text-[10px] font-extrabold px-1.5 py-0.2 rounded border border-[#1E293B]/40 mr-1"
                    >
                      {fac.shortName}
                    </span>
                  )}
                  <span className="text-slate-700">{item.text}</span>
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <span className="text-[10px] font-extrabold text-slate-500 whitespace-nowrap shrink-0">
          {item.isRealUser ? '⚡ Baru saja' : item.time}
        </span>
      </div>
    </div>
  );
}
