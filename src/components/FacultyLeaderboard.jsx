import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Crown, Users, Flame, Lock } from 'lucide-react';
import { FACULTIES } from '../services/dataService';
import { useCampus } from '../context/CampusContext';

const PODIUM_STYLES = [
  {
    rank: 1,
    medal: '🥇',
    label: 'EMAS',
    bg: 'bg-[#FEF08A]',
    heightClass: 'min-h-[136px]',
    badgeBg: 'bg-[#FACC15] text-[#1E293B]',
  },
  {
    rank: 2,
    medal: '🥈',
    label: 'PERAK',
    bg: 'bg-slate-100',
    heightClass: 'min-h-[118px]',
    badgeBg: 'bg-slate-300 text-[#1E293B]',
  },
  {
    rank: 3,
    medal: '🥉',
    label: 'PERUNGGU',
    bg: 'bg-orange-100',
    heightClass: 'min-h-[108px]',
    badgeBg: 'bg-[#FDBA74] text-[#1E293B]',
  },
];

export default function FacultyLeaderboard() {
  const { facultyScores, userKtm, activeEpisode } = useCampus();

  const ranked = useMemo(() => {
    const items = FACULTIES.map((fac) => ({
      ...fac,
      score: facultyScores[fac.id] ?? 0,
    }));
    items.sort((a, b) => b.score - a.score);
    const total = items.reduce((sum, f) => sum + f.score, 0);
    return items.map((item, idx) => ({
      ...item,
      rank: idx + 1,
      pct: total > 0 ? Math.round((item.score / total) * 1000) / 10 : 0,
    }));
  }, [facultyScores]);

  const totalPoints = useMemo(
    () => ranked.reduce((sum, f) => sum + f.score, 0),
    [ranked]
  );

  // Blind voting mode: hide exact faculty points & total counts until episode results are published/revealed!
  if (!activeEpisode?.isCompleted) {
    return (
      <section
        aria-label="Klasemen Perang Fakultas Rahasia"
        className="comic-card p-4 sm:p-5 bg-white space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <span className="comic-badge bg-[#1E293B] text-[#FACC15]">
              <Lock className="w-3.5 h-3.5" strokeWidth={2.6} />
              PERANG FAKULTAS • SKOR RAHASIA
            </span>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1E293B] leading-tight">
              Perang Fakultas Paling Kompak
            </h2>
            <p className="text-xs font-semibold text-slate-600">
              Total poin &amp; peringkat tiap fakultas dirahasiakan selama voting berjalan — seluruh skor akan diungkap saat hasil resmi dipublikasikan!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {FACULTIES.map((fac) => {
            const isMine = userKtm?.facultyId === fac.id;
            return (
              <div
                key={fac.id}
                className={`p-3 rounded-xl border-2 flex items-center justify-between gap-2.5 ${
                  isMine
                    ? 'bg-[#FEF9C3] border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B]'
                    : 'bg-[#FFFDF5] border-[#1E293B]/80'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    style={{ backgroundColor: fac.color, color: fac.badgeText }}
                    className="w-9 h-9 rounded-xl border-2 border-[#1E293B] flex items-center justify-center text-base shrink-0 shadow-[1.5px_1.5px_0px_#1E293B]"
                  >
                    {fac.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-display font-bold text-xs sm:text-sm text-[#1E293B] truncate">
                        {fac.name}
                      </span>
                      {isMine && (
                        <span className="bg-[#2563EB] text-white text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full border border-[#1E293B] shrink-0">
                          KUBUMU
                        </span>
                      )}
                    </div>
                    <p className="text-[10.5px] font-semibold text-slate-500 truncate">
                      {fac.motto}
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 bg-white border-[1.5px] border-[#1E293B] rounded-full px-2.5 py-1 text-[10px] font-black text-slate-600 shrink-0">
                  <Lock className="w-3 h-3 text-[#2563EB]" />
                  Rahasia
                </span>
              </div>
            );
          })}
        </div>

        <div className="p-3 rounded-xl bg-[#E0F2FE] border-2 border-[#1E293B] flex items-center gap-2 text-xs font-extrabold text-[#1E293B]">
          <Flame className="w-4 h-4 text-[#E11D48] shrink-0" strokeWidth={2.6} />
          <span>
            Fakultas Juara #1 akan diumumkan bersama hasil resmi &amp; disebut di Video Penyelesaian Episode{' '}
            {activeEpisode.number + 1}! Ajak teman satu jurusanmu ikut vote sekarang!
          </span>
        </div>
      </section>
    );
  }

  // Podium display order: [2nd, 1st, 3rd] for classic elevated center podium
  const podiumVisualOrder = [
    { data: ranked[1], style: PODIUM_STYLES[1] },
    { data: ranked[0], style: PODIUM_STYLES[0] },
    { data: ranked[2], style: PODIUM_STYLES[2] },
  ];

  return (
    <section
      aria-label="Leaderboard Perang Fakultas Paling Kompak"
      className="comic-card p-4 sm:p-5 bg-white space-y-4"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <span className="comic-badge bg-[#FACC15] text-[#1E293B]">
            <Trophy className="w-3.5 h-3.5" strokeWidth={2.6} />
            PERANG FAKULTAS LIVE
          </span>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1E293B] leading-tight">
            Perang Fakultas Paling Kompak
          </h2>
          <p className="text-xs font-semibold text-slate-600">
            Setiap vote &amp; booster (+1 Dukungan) langsung menambah poin kubu fakultasmu!
          </p>
        </div>

        <div className="inline-flex items-center gap-1.5 bg-[#FFFDF5] border-2 border-[#1E293B] rounded-xl px-3 py-1.5 shadow-[2px_2px_0px_#1E293B] text-xs font-black text-[#1E293B]">
          <Users className="w-3.5 h-3.5 text-[#2563EB]" />
          <span>{new Intl.NumberFormat('id-ID').format(totalPoints)} Total Poin</span>
        </div>
      </div>

      {/* Top 3 Podium (2nd - 1st - 3rd) */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3 items-end pt-2">
        {podiumVisualOrder.map(({ data, style }) => {
          if (!data) return null;
          const isMine = userKtm?.facultyId === data.id;
          const isFirst = style.rank === 1;
          return (
            <motion.div
              key={data.id}
              layout
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className={`relative rounded-2xl border-[2.5px] border-[#1E293B] shadow-[3px_3px_0px_#1E293B] p-2.5 sm:p-3 flex flex-col items-center justify-between text-center ${
                style.bg
              } ${style.heightClass} ${
                isFirst ? 'ring-2 ring-[#FACC15] -translate-y-1' : ''
              }`}
            >
              {isFirst && data.score > 0 && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#1E293B] text-[#FACC15] text-[9px] sm:text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-[#FACC15] inline-flex items-center gap-0.5 whitespace-nowrap shadow-sm">
                  <Crown className="w-3 h-3 fill-[#FACC15]" />
                  JUARA #1
                </span>
              )}

              <div className="space-y-1 mt-1">
                <div className="text-xl sm:text-2xl leading-none">
                  {style.medal}
                </div>
                <span
                  style={{ backgroundColor: data.color, color: data.badgeText }}
                  className="inline-flex items-center justify-center w-8 h-8 rounded-xl border-2 border-[#1E293B] text-base shadow-[1.5px_1.5px_0px_#1E293B]"
                >
                  {data.icon}
                </span>
              </div>

              <div className="w-full mt-1.5">
                <p className="font-display font-bold text-[11px] sm:text-xs text-[#1E293B] leading-tight line-clamp-2">
                  {data.name}
                </p>
                <p className="font-mono font-extrabold text-xs sm:text-sm text-[#1E293B] mt-0.5">
                  {new Intl.NumberFormat('id-ID').format(data.score)}
                </p>
                <span className="text-[10px] font-extrabold text-slate-600">
                  {data.pct}%
                </span>
                {isMine && (
                  <span className="mt-1 inline-block bg-[#2563EB] text-white text-[8.5px] font-black uppercase px-1.5 py-0.5 rounded-full border border-[#1E293B]">
                    KUBUMU
                  </span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Full 6-Faculty Percentage Contribution Bars */}
      <div className="space-y-2.5 pt-1">
        {ranked.map((fac) => {
          const isMine = userKtm?.facultyId === fac.id;
          return (
            <div
              key={fac.id}
              className={`p-2.5 rounded-xl border-2 transition-colors ${
                isMine
                  ? 'bg-[#FEF9C3] border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B]'
                  : 'bg-[#FFFDF5] border-[#1E293B]/80'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-display font-bold text-xs w-6 h-6 rounded-lg bg-[#1E293B] text-[#FACC15] flex items-center justify-center shrink-0">
                    #{fac.rank}
                  </span>
                  <span className="text-sm shrink-0">{fac.icon}</span>
                  <span className="font-display font-bold text-xs sm:text-sm text-[#1E293B] truncate">
                    {fac.name}
                  </span>
                  {isMine && (
                    <span className="bg-[#2563EB] text-white text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full border border-[#1E293B] shrink-0">
                      KUBUMU
                    </span>
                  )}
                </div>

                <div className="text-right shrink-0 flex items-baseline gap-1.5">
                  <span className="font-mono font-bold text-xs sm:text-sm text-[#1E293B]">
                    {new Intl.NumberFormat('id-ID').format(fac.score)}
                  </span>
                  <span className="text-[11px] font-extrabold text-slate-500">
                    ({fac.pct}%)
                  </span>
                </div>
              </div>

              <div className="h-3 w-full rounded-full bg-white border-[1.5px] border-[#1E293B] overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: `${fac.score === 0 ? 0 : Math.max(4, fac.pct)}%` }}
                  transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                  style={{ backgroundColor: fac.color }}
                  className="h-full rounded-full"
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Viral Callout */}
      <div className="p-3 rounded-xl bg-[#E0F2FE] border-2 border-[#1E293B] flex items-center gap-2 text-xs font-extrabold text-[#1E293B]">
        <Flame className="w-4 h-4 text-[#E11D48] shrink-0" strokeWidth={2.6} />
        <span>
          Fakultas Juara #1 akan disebut di Video Penyelesaian Episode{' '}
          {activeEpisode.number + 1}! Ajak teman satu jurusanmu ikut vote sekarang!
        </span>
      </div>
    </section>
  );
}
