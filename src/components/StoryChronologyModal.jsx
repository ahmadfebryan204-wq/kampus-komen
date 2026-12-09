import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Film,
  Flame,
  Volume2,
} from 'lucide-react';
import { STORY_CHRONOLOGY_SLIDES } from '../services/dataService';
import { useCampus } from '../context/CampusContext';

function IntroCampusPanelSvg() {
  return (
    <svg viewBox="0 0 420 230" className="w-full h-full block bg-[#BAE6FD]">
      {/* Sun & Clouds */}
      <circle cx="355" cy="48" r="24" fill="#FACC15" stroke="#1E293B" strokeWidth="3" />
      <g fill="#FFFFFF" stroke="#1E293B" strokeWidth="2.5">
        <rect x="44" y="34" width="76" height="24" rx="12" />
        <rect x="195" y="24" width="64" height="20" rx="10" />
      </g>
      {/* Campus Ground */}
      <rect x="0" y="156" width="420" height="74" fill="#A7F3D0" stroke="#1E293B" strokeWidth="3" />
      {/* GKB Building with Zoom Arrow */}
      <rect x="210" y="74" width="150" height="96" rx="12" fill="#FFFDF5" stroke="#1E293B" strokeWidth="3" />
      <polygon points="204,78 285,38 366,78" fill="#38BDF8" stroke="#1E293B" strokeWidth="3" />
      <rect x="230" y="92" width="32" height="22" rx="4" fill="#FACC15" stroke="#1E293B" strokeWidth="2.5" />
      <rect x="272" y="92" width="32" height="22" rx="4" fill="#E0F2FE" stroke="#1E293B" strokeWidth="2.5" />
      <rect x="314" y="92" width="32" height="22" rx="4" fill="#E0F2FE" stroke="#1E293B" strokeWidth="2.5" />
      <text x="285" y="152" textAnchor="middle" fill="#1E293B" fontSize="12" fontWeight="900">
        GKB LANTAI 2
      </text>
      {/* Campus Gate */}
      <rect x="36" y="114" width="118" height="56" rx="8" fill="#FACC15" stroke="#1E293B" strokeWidth="3" />
      <rect x="52" y="128" width="86" height="42" rx="6" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.5" />
      <text x="95" y="124" textAnchor="middle" fill="#1E293B" fontSize="8.5" fontWeight="900">
        GERBANG KAMPUS
      </text>
      {/* Speed Ramp Zoom Line */}
      <path
        d="M115 150 Q168 112 225 103"
        fill="none"
        stroke="#FB7185"
        strokeWidth="4"
        strokeDasharray="8 6"
        strokeLinecap="round"
      />
      <circle cx="246" cy="103" r="14" fill="none" stroke="#FB7185" strokeWidth="3" />
      <text x="165" y="102" fill="#1E293B" fontSize="10" fontWeight="900">
        ZOOM IN →
      </text>
    </svg>
  );
}

function LecturerDoorPanelSvg() {
  return (
    <svg viewBox="0 0 420 230" className="w-full h-full block bg-[#FEF3C7]">
      {/* Anime Comic Tension Lines */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <line
          key={i}
          x1={i * 60}
          y1="0"
          x2="210"
          y2="115"
          stroke="#FB7185"
          strokeWidth="2"
          opacity="0.32"
        />
      ))}
      {/* Hallway Floor */}
      <polygon points="0,230 120,162 300,162 420,230" fill="#CBD5E1" stroke="#1E293B" strokeWidth="2.5" />
      {/* Classroom Door */}
      <rect x="278" y="42" width="104" height="146" rx="8" fill="#FDE68A" stroke="#1E293B" strokeWidth="3.5" />
      <rect x="296" y="62" width="68" height="44" rx="5" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.5" />
      <circle cx="293" cy="124" r="6" fill="#1E293B" />
      <text x="330" y="160" textAnchor="middle" fill="#1E293B" fontSize="10" fontWeight="900">
        R. 204 GKB
      </text>
      {/* Dramatic Silhouette of Pak Hendra */}
      <g transform="translate(155, 42)">
        <ellipse cx="0" cy="148" rx="46" ry="11" fill="#1E293B" opacity="0.35" />
        {/* Body */}
        <path d="M-30 144 L-22 60 C-22 46, 22 46, 22 60 L30 144 Z" fill="#1E293B" />
        {/* Head + Glasses Glint */}
        <circle cx="0" cy="30" r="22" fill="#1E293B" />
        <rect x="-14" y="25" width="11" height="6" rx="2" fill="#FFFFFF" />
        <rect x="3" y="25" width="11" height="6" rx="2" fill="#FFFFFF" />
        {/* Thick Attendance Book */}
        <rect x="16" y="76" width="28" height="36" rx="4" fill="#FB7185" stroke="#1E293B" strokeWidth="2.5" />
        <text x="30" y="98" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="900">
          ABSEN
        </text>
      </g>
      {/* SFX & Tag (positioned cleanly away from top-left PANEL 3/3 badge) */}
      <rect x="214" y="12" width="190" height="26" rx="10" fill="#FB7185" stroke="#1E293B" strokeWidth="2.5" />
      <text x="309" y="29" textAnchor="middle" fill="#FFFFFF" fontSize="10.5" fontWeight="900">
        PAK HENDRA • 10 LANGKAH!
      </text>
      <text x="20" y="204" fill="#1E293B" fontSize="14.5" fontWeight="900" fontStyle="italic">
        DUK... DUK... DUK...
      </text>
    </svg>
  );
}

export default function StoryChronologyModal() {
  const { isChronologyOpen, setIsChronologyOpen, setActiveTab } = useCampus();
  const [slideIdx, setSlideIdx] = useState(0);

  const slide = STORY_CHRONOLOGY_SLIDES[slideIdx] || STORY_CHRONOLOGY_SLIDES[0];
  const isLast = slideIdx === STORY_CHRONOLOGY_SLIDES.length - 1;

  const handleClose = () => {
    setIsChronologyOpen(false);
    setTimeout(() => setSlideIdx(0), 220);
  };

  const handleVoteNow = () => {
    setIsChronologyOpen(false);
    setSlideIdx(0);
    setActiveTab('mission');
  };

  return (
    <AnimatePresence>
      {isChronologyOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Kronologi Kejadian Video 1"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-[#1E293B]/75 backdrop-blur-sm"
          />

          {/* Comic Panel 3-Slide Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="relative w-full max-w-lg bg-[#FFFDF5] border-[3px] border-[#1E293B] rounded-3xl shadow-[6px_6px_0px_#1E293B] overflow-hidden max-h-[92vh] flex flex-col"
          >
            {/* Header Bar */}
            <div
              style={{ backgroundColor: slide.accentBg }}
              className="px-4 py-3 border-b-[2.5px] border-[#1E293B] flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Film className="w-5 h-5 text-[#1E293B] shrink-0" strokeWidth={2.6} />
                <div className="leading-tight min-w-0">
                  <span className="block text-[10px] font-black uppercase text-[#1E293B]/80">
                    {slide.timecode}
                  </span>
                  <span className="font-display font-bold text-sm text-[#1E293B] truncate block">
                    Kronologi Video 1 • {slide.badge}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleClose}
                aria-label="Tutup kronologi"
                className="w-11 h-11 rounded-xl bg-white border-2 border-[#1E293B] shadow-[2px_2px_0px_#1E293B] flex items-center justify-center shrink-0 hover:bg-slate-100"
              >
                <X className="w-4 h-4 text-[#1E293B]" strokeWidth={2.8} />
              </button>
            </div>

            {/* Slide Body */}
            <div className="p-4 sm:p-5 space-y-3.5 overflow-y-auto">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.slideNumber}
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -24 }}
                  transition={{ duration: 0.22 }}
                  className="space-y-3.5"
                >
                  {/* Visual Comic Frame */}
                  <div className="relative rounded-2xl border-[2.5px] border-[#1E293B] shadow-[3px_3px_0px_#1E293B] overflow-hidden bg-slate-100 h-56 sm:h-64">
                    {slide.type === 'intro_campus' && <IntroCampusPanelSvg />}
                    {slide.type === 'broken_cable' && (
                      <img
                        src={slide.imageUrl}
                        alt="Doni tersandung kabel proyektor hingga patah dan layar NO SIGNAL"
                        className="w-full h-full object-cover object-center"
                      />
                    )}
                    {slide.type === 'lecturer_door' && <LecturerDoorPanelSvg />}

                    <span className="absolute top-2.5 left-2.5 bg-[#1E293B] text-[#FACC15] text-[10px] font-black uppercase px-2.5 py-1 rounded-full border border-white/30">
                      PANEL {slide.slideNumber} / 3
                    </span>
                  </div>

                  {/* Narrative & Speech Quote */}
                  <div className="space-y-2">
                    <h3 className="font-display font-bold text-lg sm:text-xl text-[#1E293B] leading-snug">
                      {slide.title}
                    </h3>
                    <div className="flex items-start gap-2 p-2.5 rounded-xl bg-[#FEF9C3] border-2 border-[#1E293B] text-xs font-extrabold text-[#1E293B] italic">
                      <Volume2 className="w-4 h-4 text-[#E11D48] shrink-0 mt-0.5" />
                      <span>{slide.quote}</span>
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
                      {slide.caption}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Progress Dots (44x44px touch targets) */}
              <div className="flex items-center justify-center gap-1">
                {STORY_CHRONOLOGY_SLIDES.map((s, idx) => (
                  <button
                    key={s.slideNumber}
                    type="button"
                    aria-label={`Buka Slide ${s.slideNumber}`}
                    onClick={() => setSlideIdx(idx)}
                    className="min-w-[44px] min-h-[44px] flex items-center justify-center"
                  >
                    <span
                      className={`h-2.5 rounded-full border border-[#1E293B] transition-all block ${
                        idx === slideIdx
                          ? 'w-8 bg-[#FACC15]'
                          : 'w-2.5 bg-slate-200 hover:bg-slate-300'
                      }`}
                    />
                  </button>
                ))}
              </div>

              {/* Navigation Controls */}
              <div className="flex items-center gap-2.5 pt-1">
                {slideIdx > 0 && (
                  <button
                    type="button"
                    onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                    className="comic-btn bg-white hover:bg-slate-100 text-[#1E293B] px-3.5 py-2.5 text-xs sm:text-sm"
                  >
                    <ChevronLeft className="w-4 h-4" strokeWidth={2.8} />
                    <span>Balik</span>
                  </button>
                )}

                {isLast ? (
                  <button
                    type="button"
                    onClick={handleVoteNow}
                    className="flex-1 comic-btn bg-[#FB7185] hover:bg-[#F43F5E] text-white px-4 py-3 text-xs sm:text-sm font-black uppercase tracking-wide"
                  >
                    <Flame className="w-4 h-4 text-[#FACC15]" strokeWidth={2.8} />
                    <span>BANTU RAKA SEKARANG (VOTE)</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIdx((i) =>
                        Math.min(STORY_CHRONOLOGY_SLIDES.length - 1, i + 1)
                      )
                    }
                    className="flex-1 comic-btn bg-[#FACC15] hover:bg-yellow-400 text-[#1E293B] px-4 py-3 text-xs sm:text-sm font-black"
                  >
                    <span>Lanjut ke Slide {slideIdx + 2}</span>
                    <ChevronRight className="w-4 h-4" strokeWidth={2.8} />
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
