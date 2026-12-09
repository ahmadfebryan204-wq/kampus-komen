import React from 'react';
import { motion } from 'framer-motion';
import {
  Map,
  Flame,
  MessageSquareText,
  IdCard,
  GraduationCap,
  SlidersHorizontal,
  ChevronRight,
  Radio,
} from 'lucide-react';
import { useCampusStore } from '../../store/useCampusStore';

export const NAV_ITEMS = [
  { id: 'peta', label: 'Peta Kampus', shortLabel: 'Peta Kampus', icon: Map },
  { id: 'misi', label: 'Misi Aktif', shortLabel: 'Misi Aktif', icon: Flame, hasAlert: true },
  { id: 'mading', label: 'Mading Kampus', shortLabel: 'Mading Kampus', icon: MessageSquareText },
  { id: 'ktm', label: 'KTM Saya', shortLabel: 'KTM Saya', icon: IdCard },
];

export default function Header() {
  const activeTab = useCampusStore((s) => s.activeTab);
  const setActiveTab = useCampusStore((s) => s.setActiveTab);
  const onlineCount = useCampusStore((s) => s.onlineCount);
  const activeEpisodeId = useCampusStore((s) => s.activeEpisodeId);
  const episodes = useCampusStore((s) => s.episodes);
  const madingCount = useCampusStore((s) => s.madingPosts.length);
  const navigateToAdmin = useCampusStore((s) => s.navigateToAdmin);
  const isCinematicMode = useCampusStore((s) => s.isCinematicMode);
  const isAdminRoute = useCampusStore((s) => s.isAdminRoute);

  const activeEpisode =
    episodes.find((ep) => ep.id === activeEpisodeId) || episodes[0];

  const formattedOnline = new Intl.NumberFormat('id-ID').format(onlineCount);

  return (
    <header className="sticky top-0 z-40 bg-[#FFFDF5]/95 backdrop-blur-md border-b-[2.5px] border-slate-900">
      {/* Main Row */}
      <div className="max-w-6xl mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-2">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => setActiveTab('peta')}
          className="flex items-center gap-2.5 text-left group focus:outline-none"
          aria-label="Kampus Komen Beranda"
        >
          <div className="relative w-10 h-10 rounded-xl bg-campus-blue border-2 border-slate-900 shadow-comic-sm flex items-center justify-center shrink-0 transition-transform group-hover:-rotate-3 group-active:translate-y-0.5">
            <GraduationCap className="w-6 h-6 text-yellow-300" strokeWidth={2.5} />
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-yellow-300 border-2 border-slate-900 flex items-center justify-center text-[9px] font-black leading-none text-slate-900">
              !
            </span>
          </div>
          <div className="leading-tight min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-display font-bold text-lg sm:text-xl tracking-tight text-slate-900 truncate">
                Kampus <span className="text-campus-blue">Komen</span>
              </span>
            </div>
            <span className="hidden sm:block text-[11px] font-bold text-slate-500">
              Follow = Jadi Mahasiswa
            </span>
          </div>
        </button>

        {/* Desktop Top Navigation */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden md:flex items-center gap-1.5 bg-white border-2 border-slate-900 rounded-2xl p-1 shadow-comic-sm"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative px-3.5 py-2 rounded-xl text-sm font-extrabold flex items-center gap-2 transition-colors ${
                  isActive
                    ? 'text-slate-900'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="desktopActiveTab"
                    transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                    className="absolute inset-0 bg-yellow-300 border-2 border-slate-900 rounded-xl shadow-[2px_2px_0px_0px_#0F172A]"
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Icon className="w-4 h-4" strokeWidth={2.5} />
                  <span>{item.label}</span>
                  {item.hasAlert && (
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600" />
                    </span>
                  )}
                  {item.id === 'mading' && (
                    <span className="text-[10px] font-black px-1.5 py-0.5 rounded-full bg-slate-900 text-white leading-none">
                      {madingCount}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Live Online Indicator & Creator Toggle */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            className="flex items-center gap-1.5 sm:gap-2 bg-emerald-50 border-2 border-slate-900 rounded-full px-2.5 sm:px-3 py-1 shadow-[2px_2px_0px_0px_#0F172A]"
            title="Jumlah warga kampus yang sedang aktif membuka web"
          >
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 border border-slate-900" />
            </span>
            <span className="text-[11px] sm:text-xs font-extrabold text-slate-900 whitespace-nowrap">
              {formattedOnline}{' '}
              <span className="hidden xs:inline sm:inline">Mahasiswa Online</span>
              <span className="xs:hidden sm:hidden">Online</span>
            </span>
          </div>

          {!isCinematicMode && !isAdminRoute && (
            <button
              type="button"
              onClick={navigateToAdmin}
              title="Dashboard Admin Kreator (/admin)"
              aria-label="Buka Mode Kreator"
              className="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 border-2 border-slate-900 shadow-[2px_2px_0px_0px_#0F172A] flex items-center justify-center transition-transform active:translate-y-0.5"
            >
              <SlidersHorizontal className="w-4 h-4 text-slate-900" strokeWidth={2.5} />
            </button>
          )}
        </div>
      </div>

      {/* Active Episode Alert Strip */}
      <div className="bg-campus-blue border-t-2 border-slate-900">
        <div className="max-w-6xl mx-auto px-3 sm:px-5 py-1.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('misi')}
            className="flex items-center gap-2 min-w-0 text-left group w-full sm:w-auto"
          >
            <span className="inline-flex items-center gap-1 bg-red-500 text-white text-[9.5px] sm:text-[10px] font-black uppercase tracking-wider px-1.5 sm:px-2 py-0.5 rounded-full border-[1.5px] border-slate-900 shrink-0">
              <Radio className="w-2.5 h-2.5 sm:w-3 sm:h-3 animate-pulse" strokeWidth={2.5} />
              LIVE
            </span>
            <span className="inline-flex items-center gap-1.5 bg-yellow-300 text-slate-900 text-[10px] sm:text-xs font-black uppercase tracking-tight sm:tracking-wide px-2 sm:px-2.5 py-0.5 rounded-lg border-[1.5px] border-slate-900 shadow-[1.5px_1.5px_0px_0px_#0F172A] truncate">
              <span className="truncate">{activeEpisode?.badge}</span>
            </span>
            <span className="hidden sm:inline-flex items-center gap-0.5 text-xs font-bold text-yellow-200 group-hover:text-white transition-colors shrink-0">
              Bantu Vote Sekarang
              <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('misi')}
            aria-label="Buka Misi Aktif"
            className="sm:hidden inline-flex items-center text-yellow-300 shrink-0"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={3} />
          </button>
        </div>
      </div>
    </header>
  );
}
