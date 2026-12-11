import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Flame, StickyNote, IdCard } from 'lucide-react';
import { useCampus } from '../context/CampusContext';

export const MAIN_TABS = [
  { id: 'map', label: 'Peta Kampus', icon: MapPin },
  { id: 'mission', label: 'Voting Misi', icon: Flame, liveBadge: true },
  { id: 'mading', label: 'Mading', icon: StickyNote },
  { id: 'ktm', label: 'KTM Saya', icon: IdCard },
];

export default function Navbar({ variant = 'mobile' }) {
  const { activeTab, setActiveTab, isAdminRoute, isCinematic } = useCampus();

  if (isCinematic) return null;

  if (variant === 'desktop') {
    return (
      <nav
        aria-label="Navigasi Utama Desktop"
        className="hidden md:flex items-center gap-1 bg-white border-[2.5px] border-[#1E293B] rounded-2xl p-1 shadow-[3px_3px_0px_#1E293B]"
      >
        {MAIN_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = !isAdminRoute && activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`relative px-2.5 lg:px-3.5 py-2 rounded-xl text-xs lg:text-sm font-extrabold flex items-center gap-1.5 transition-colors min-h-[40px] ${
                isActive
                  ? 'text-[#1E293B]'
                  : 'text-slate-600 hover:text-[#1E293B] hover:bg-slate-100'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="bpDesktopTabPill"
                  transition={{ type: 'spring', stiffness: 430, damping: 32 }}
                  className="absolute inset-0 bg-[#FACC15] border-2 border-[#1E293B] rounded-xl shadow-[2px_2px_0px_#1E293B]"
                />
              )}
              <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
                <Icon className="w-4 h-4 shrink-0" strokeWidth={2.5} />
                <span>{tab.label}</span>
                {tab.liveBadge && (
                  <span className="bg-[#FB7185] text-white text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full border border-[#1E293B] leading-none animate-pulse">
                    LIVE
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </nav>
    );
  }

  // Mobile Fixed Bottom Navigation Bar (< 768px)
  return (
    <nav
      aria-label="Navigasi Utama Mobile"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#FFFDF5]/95 backdrop-blur-md border-t-[2.5px] border-[#1E293B] px-2 pt-2 pb-safe shadow-[0_-4px_14px_rgba(30,41,59,0.1)]"
    >
      <div className="grid grid-cols-4 gap-1.5 max-w-md mx-auto">
        {MAIN_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = !isAdminRoute && activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="relative flex flex-col items-center justify-center py-1.5 px-1 rounded-xl min-h-[54px] focus:outline-none"
            >
              {isActive && (
                <motion.span
                  layoutId="bpMobileTabPill"
                  transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                  className="absolute inset-0 bg-[#FACC15] border-2 border-[#1E293B] rounded-xl shadow-[2px_2px_0px_#1E293B]"
                />
              )}
              <span className="relative z-10 flex flex-col items-center gap-0.5">
                <span className="relative">
                  <Icon
                    className={`w-5 h-5 ${
                      isActive ? 'text-[#1E293B]' : 'text-slate-600'
                    }`}
                    strokeWidth={isActive ? 2.7 : 2.2}
                  />
                  {tab.liveBadge && (
                    <span className="absolute -top-2 -right-4 bg-[#FB7185] text-white text-[7.5px] font-black uppercase px-1 py-0.2 rounded-full border border-[#1E293B] leading-tight">
                      LIVE
                    </span>
                  )}
                </span>
                <span
                  className={`text-[10.5px] leading-tight whitespace-nowrap ${
                    isActive
                      ? 'font-black text-[#1E293B]'
                      : 'font-bold text-slate-600'
                  }`}
                >
                  {tab.label}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
