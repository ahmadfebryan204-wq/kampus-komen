import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Trophy,
  Crown,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  CheckCircle2,
  MessageSquareQuote,
} from 'lucide-react';
import { FACULTIES } from '../services/dataService';
import { useCampus } from '../context/CampusContext';
import AvatarIllustration from './AvatarIllustration';

export default function PublishedResultsSection() {
  const { publicPublishedResults } = useCampus();
  const [expandedMap, setExpandedMap] = useState({});

  if (!publicPublishedResults || publicPublishedResults.length === 0) {
    return null;
  }

  const toggleExpand = (epId) => {
    setExpandedMap((prev) => ({
      ...prev,
      [epId]: prev[epId] === undefined ? false : !prev[epId],
    }));
  };

  return (
    <section
      aria-label="Publikasi Hasil Resmi Voting Episode Sebelumnya"
      className="space-y-3"
    >
      {publicPublishedResults.map((res, idx) => {
        // Default open for the most recent published episode so visitors immediately see it!
        const isExpanded =
          expandedMap[res.episodeId] !== undefined
            ? expandedMap[res.episodeId]
            : idx === 0;
        const winner = res.winnerOption || res.options?.[0] || {};
        const topFac = res.topFaculty || {};
        const hasTopFac = Number(topFac.score || 0) > 0;
        const formattedVotes = new Intl.NumberFormat('id-ID').format(
          res.totalVotes || 0
        );

        return (
          <motion.article
            key={res.episodeId}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="comic-card p-4 sm:p-5 bg-gradient-to-br from-[#FEF08A] via-[#FFFDF5] to-[#ECFDF5] space-y-3"
          >
            {/* Header Strip + Expand/Collapse Toggle */}
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="comic-badge bg-[#1E293B] text-[#FACC15]">
                    <Trophy className="w-3.5 h-3.5" strokeWidth={2.6} />
                    {res.pillLabel ||
                      `HASIL RESMI EPISODE ${res.episodeNumber}`}
                  </span>
                  <span className="comic-badge bg-[#34D399] text-[#1E293B]">
                    <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.6} />
                    DIPUBLIKASIKAN • {formattedVotes} SUARA
                  </span>
                </div>

                <h2 className="font-display font-bold text-base sm:text-xl text-[#1E293B] leading-snug">
                  {res.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => toggleExpand(res.episodeId)}
                className="comic-btn bg-white hover:bg-slate-50 text-[#1E293B] px-3 py-1.5 text-xs font-black shrink-0"
              >
                <span>{isExpanded ? 'Ringkas' : 'Lihat Hasil Lengkap'}</span>
                {isExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5" strokeWidth={2.8} />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" strokeWidth={2.8} />
                )}
              </button>
            </div>

            {/* Winner Highlight Box (Always Visible!) */}
            {winner.code && (
              <div className="p-3.5 rounded-2xl bg-white border-[2.5px] border-[#1E293B] shadow-[3px_3px_0px_#1E293B] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-3 min-w-0">
                  <div className="px-3 py-2 rounded-2xl bg-[#FACC15] border-2 border-[#1E293B] text-center shrink-0">
                    <span className="inline-flex items-center gap-1 text-[9.5px] font-black uppercase text-[#1E293B]">
                      <Crown className="w-3 h-3 fill-[#1E293B]" />
                      MENANG
                    </span>
                    <span className="font-display font-bold text-xl sm:text-2xl text-[#1E293B] leading-none block mt-0.5">
                      {new Intl.NumberFormat('id-ID', {
                        maximumFractionDigits: 1,
                      }).format(winner.pct || 0)}
                      %
                    </span>
                  </div>

                  <div className="min-w-0 space-y-0.5">
                    <span className="inline-block font-display font-bold text-[10.5px] uppercase bg-[#1E293B] text-[#FACC15] px-2 py-0.5 rounded">
                      SOLUSI TERPILIH • OPSI {winner.code}
                    </span>
                    <p className="font-display font-bold text-sm sm:text-base text-[#1E293B] leading-snug">
                      {winner.title}
                    </p>
                    <p className="text-[11px] font-extrabold text-slate-500">
                      Dipilih oleh{' '}
                      {new Intl.NumberFormat('id-ID').format(winner.votes || 0)}{' '}
                      suara warga kampus
                    </p>
                  </div>
                </div>

                {/* Watch Resolution Video Links */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={
                      res.tiktokUrl || 'https://www.tiktok.com/@kampuskomen'
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#1E293B] hover:bg-slate-800 text-white border-2 border-[#1E293B] rounded-xl px-3 py-2 text-[11px] font-black shadow-[2px_2px_0px_#FB7185] min-h-[40px]"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#FACC15]" />
                    <span>Video Hasil (TikTok)</span>
                  </a>
                  <a
                    href={
                      res.youtubeUrl || 'https://www.youtube.com/@kampuskomen'
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 bg-[#E11D48] hover:bg-[#BE123C] text-white border-2 border-[#1E293B] rounded-xl px-3 py-2 text-[11px] font-black shadow-[2px_2px_0px_#1E293B] min-h-[40px]"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-[#FEF08A]" />
                    <span>YouTube</span>
                  </a>
                </div>
              </div>
            )}

            {/* Expandable Full Breakdown: All 3 Options + Top #1 Faculty + Pinned Mading */}
            <AnimatePresence initial={false}>
              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden space-y-3 pt-1"
                >
                  {/* 3 Option Final Breakdown */}
                  {Array.isArray(res.options) && res.options.length > 0 && (
                    <div className="p-3.5 rounded-2xl bg-white/90 border-2 border-[#1E293B] space-y-2.5">
                      <p className="text-[11px] font-black uppercase tracking-wide text-slate-600">
                        Rekap Akhir Perolehan Suara Episode {res.episodeNumber}
                      </p>
                      <div className="space-y-2">
                        {res.options.map((opt) => {
                          const isWin = opt.code === winner.code;
                          const pctVal = Math.min(100, Number(opt.pct || 0));
                          return (
                            <div key={opt.id || opt.code} className="space-y-1">
                              <div className="flex items-center justify-between gap-2 text-xs font-extrabold text-[#1E293B]">
                                <span className="truncate">
                                  {isWin ? '👑 ' : ''}Opsi {opt.code}:{' '}
                                  {opt.title}
                                </span>
                                <span className="font-mono shrink-0">
                                  {new Intl.NumberFormat('id-ID').format(
                                    opt.votes || 0
                                  )}{' '}
                                  suara (
                                  {new Intl.NumberFormat('id-ID', {
                                    maximumFractionDigits: 1,
                                  }).format(opt.pct || 0)}
                                  %)
                                </span>
                              </div>
                              <div className="h-2.5 w-full rounded-full bg-slate-100 border border-[#1E293B] overflow-hidden">
                                <div
                                  style={{
                                    width: `${pctVal}%`,
                                    backgroundColor: opt.color || '#F97316',
                                  }}
                                  className="h-full rounded-full"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Top Faculty Champion + Pinned Mading Highlights */}
                  {(hasTopFac ||
                    (Array.isArray(res.pinnedNotes) &&
                      res.pinnedNotes.length > 0)) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {hasTopFac && (
                        <div className="p-3 rounded-2xl bg-[#FEF9C3] border-2 border-[#1E293B] flex items-center gap-2.5">
                          <span
                            style={{ backgroundColor: topFac.color || '#F97316' }}
                            className="w-10 h-10 rounded-xl border-2 border-[#1E293B] flex items-center justify-center text-lg shrink-0"
                          >
                            {topFac.icon || '🏆'}
                          </span>
                          <div className="min-w-0">
                            <span className="block text-[10px] font-black uppercase text-amber-900">
                              🥇 Fakultas Juara #1 Episode {res.episodeNumber}
                            </span>
                            <p className="font-display font-bold text-sm text-[#1E293B] truncate">
                              Fakultas {topFac.name}
                            </p>
                            <p className="text-[11px] font-extrabold text-slate-600">
                              {new Intl.NumberFormat('id-ID').format(
                                topFac.score
                              )}{' '}
                              Poin ({topFac.pct}%)
                            </p>
                          </div>
                        </div>
                      )}

                      {Array.isArray(res.pinnedNotes) &&
                        res.pinnedNotes.slice(0, 1).map((note) => {
                          const fac =
                            FACULTIES.find((f) => f.id === note.facultyId) ||
                            FACULTIES[0];
                          return (
                            <div
                              key={note.id}
                              className="p-3 rounded-2xl bg-[#E0F2FE] border-2 border-[#1E293B] flex items-start gap-2.5"
                            >
                              <div className="w-9 h-9 rounded-full border-2 border-[#1E293B] overflow-hidden shrink-0">
                                <AvatarIllustration
                                  avatarId={note.avatarId}
                                  bgColor={note.avatarBg}
                                  rounded="40"
                                />
                              </div>
                              <div className="min-w-0">
                                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-[#1E293B]">
                                  <MessageSquareQuote className="w-3 h-3 text-[#2563EB]" />
                                  Komentar Mading Terpilih • {note.username} (
                                  {fac.shortName})
                                </span>
                                <p className="text-xs font-bold text-[#1E293B] line-clamp-2 mt-0.5">
                                  &ldquo;{note.content}&rdquo;
                                </p>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.article>
        );
      })}
    </section>
  );
}
