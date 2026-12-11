import React, { useRef } from 'react';
import { GraduationCap, Radio, ChevronRight, Clock } from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import Navbar from './Navbar';

export default function TopHeader() {
  const {
    countdownSeconds,
    activeEpisode,
    setActiveTab,
    navigateToAdmin,
    isCinematic,
  } = useCampus();

  // Secret 5x logo tap opens /admin (STEP 6 compatible!)
  const clickCountRef = useRef(0);
  const timerRef = useRef(null);

  const handleLogoClick = () => {
    clickCountRef.current += 1;
    clearTimeout(timerRef.current);
    if (clickCountRef.current >= 5) {
      clickCountRef.current = 0;
      navigateToAdmin();
      return;
    }
    timerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 1200);
    setActiveTab('map');
  };

  if (isCinematic) return null;

  const safeSec = Math.max(0, Math.floor(countdownSeconds || 0));
  const d = Math.floor(safeSec / 86400);
  const h = Math.floor((safeSec % 86400) / 3600);
  const m = Math.floor((safeSec % 3600) / 60);
  const compactTimer =
    safeSec === 0
      ? 'Waktu Habis'
      : d > 0
      ? `${d}h ${String(h).padStart(2, '0')}j ${String(m).padStart(2, '0')}m`
      : `${String(h).padStart(2, '0')}j ${String(m).padStart(2, '0')}m`;

  return (
    <header className="sticky top-0 z-40 bg-[#FFFDF5]/95 backdrop-blur-md border-b-[2.5px] border-[#1E293B]">
      {/* Row 1: Logo + Desktop Navbar + Live Online Badge */}
      <div className="max-w-6xl mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-2">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={handleLogoClick}
          className="flex items-center gap-2 text-left group focus:outline-none shrink-0 min-h-[44px]"
          aria-label="KAMPUS KOMEN Beranda"
        >
          <div className="relative w-10 h-10 rounded-xl bg-[#FACC15] border-[2.5px] border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B] flex items-center justify-center transition-transform group-hover:-rotate-3">
            <GraduationCap className="w-6 h-6 text-[#1E293B]" strokeWidth={2.6} />
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#FB7185] border-2 border-[#1E293B] flex items-center justify-center text-[9px] font-black text-white leading-none">
              !
            </span>
          </div>
          <div className="leading-tight">
            <span className="font-display font-bold text-base sm:text-xl tracking-tight text-[#1E293B] block">
              KAMPUS <span className="text-[#2563EB]">KOMEN</span>
            </span>
            <span className="hidden sm:block text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              Serial Interaktif TikTok &amp; YouTube
            </span>
          </div>
        </button>

        {/* Desktop Top Navigation Bar */}
        <Navbar variant="desktop" />

        {/* Live Countdown Badge (No vote counts exposed to public!) */}
        <button
          type="button"
          onClick={() => setActiveTab('mission')}
          className="flex items-center gap-1.5 bg-[#FEF9C3] hover:bg-[#FEF08A] border-2 border-[#1E293B] rounded-full px-2.5 sm:px-3 py-1 shadow-[2px_2px_0px_#1E293B] shrink-0 transition-colors"
          title="Sisa waktu voting episode aktif (hasil suara dirahasiakan hingga waktu habis)"
        >
          <Clock
            className="w-3.5 h-3.5 text-[#E11D48] shrink-0"
            strokeWidth={2.7}
          />
          <span className="text-[10.5px] sm:text-xs font-extrabold text-[#1E293B] whitespace-nowrap">
            <span className="hidden sm:inline">Sisa </span>
            <span className="font-display">{compactTimer}</span>
          </span>
        </button>
      </div>

      {/* Row 2: Active Episode Pill Strip (44px thumb-friendly strip) */}
      <div className="bg-[#1E293B] text-white border-t-2 border-[#1E293B]">
        <button
          type="button"
          onClick={() => setActiveTab('mission')}
          className="w-full max-w-6xl mx-auto px-3 sm:px-5 min-h-[44px] py-1.5 flex items-center justify-between gap-2 text-left group"
        >
          <span className="flex items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1 bg-[#FACC15] text-[#1E293B] font-display text-[10.5px] sm:text-xs font-bold uppercase tracking-wide px-2.5 py-0.5 rounded-full border border-[#1E293B] shrink-0">
              <Radio className="w-3 h-3 text-[#E11D48] animate-pulse" strokeWidth={2.8} />
              {activeEpisode.pillLabel || `EPISODE ${activeEpisode.number} AKTIF`}
            </span>
            <span className="text-[11px] sm:text-xs font-bold text-slate-100 truncate group-hover:text-[#FACC15] transition-colors">
              {activeEpisode.number === 1 &&
              activeEpisode.crisisBuildingId === 'gkb'
                ? 'Krisis Kabel Proyektor di GKB Lt. 2!'
                : activeEpisode.title}
            </span>
          </span>

          <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold text-[#38BDF8] group-hover:text-[#FACC15] shrink-0 transition-colors">
            <span>Vote</span>
            <ChevronRight className="w-3.5 h-3.5" strokeWidth={2.8} />
          </span>
        </button>
      </div>
    </header>
  );
}
