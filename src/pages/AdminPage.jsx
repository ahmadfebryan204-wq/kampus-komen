import React, { useCallback, useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import {
  Lock,
  ArrowLeft,
  Radio,
  Pin,
  Trash2,
  RotateCcw,
  ShieldCheck,
  Clapperboard,
  Sliders,
  MessageSquare,
  Crown,
  Trophy,
  Flame,
  Sparkles,
  GraduationCap,
  Save,
  Database,
  Check,
  Play,
  Clock,
  Users,
  CalendarClock,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  DEFAULT_EPISODE_DURATION_MINUTES,
  FACULTIES,
} from '../services/dataService';
import { getStorageModeLabel, isSupabaseConfigured } from '../lib/supabaseClient';
import { useCampus } from '../context/CampusContext';
import AvatarIllustration from '../components/AvatarIllustration';

const ADMIN_TABS = [
  {
    id: 'record',
    label: 'Mode Rekam 9:16 (TikTok & YouTube)',
    shortLabel: 'Mode Rekam (9:16)',
    icon: Clapperboard,
  },
  {
    id: 'episode',
    label: 'Manajemen Episode & Preset',
    shortLabel: 'Episode & Preset',
    icon: Sliders,
  },
  {
    id: 'mading',
    label: 'Moderasi Mading',
    shortLabel: 'Moderasi Mading',
    icon: MessageSquare,
  },
];

function RollingNumber({ value }) {
  const mv = useMotionValue(value);
  const sp = useSpring(mv, { stiffness: 85, damping: 18 });
  const [text, setText] = useState(() =>
    new Intl.NumberFormat('id-ID').format(value)
  );

  useEffect(() => {
    mv.set(value);
  }, [mv, value]);

  useEffect(() => {
    const unsub = sp.on('change', (latest) => {
      setText(new Intl.NumberFormat('id-ID').format(Math.round(latest)));
    });
    return () => unsub();
  }, [sp]);

  return <span>{text}</span>;
}

/**
 * Fullscreen Clean 9:16 Recording Screen for TikTok Video 2 Intro (00-12s)
 * Secret Keyboard Shortcuts:
 * - `1`: Progress bar rockets 85% -> 100% + confetti explosion
 * - `2`: Dramatic Winner Option Reveal + big final percentage
 * - `3`: Spotlight Fakultas Juara #1 + 2 Pinned Mading Sticky Notes
 * - `0`: Reset to 85% standby
 * - `Escape`: Exit screen
 */
function CinematicRecordingScreen({ onClose }) {
  const { activeEpisode, facultyScores, madingList } = useCampus();

  // stage: 0 = standby (85%), 1 = surge 85%->100%+, 2 = winner reveal, 3 = faculty #1 + 2 pinned notes
  const [stage, setStage] = useState(0);
  const [barPct, setBarPct] = useState(85);

  const targetVotes = activeEpisode.targetVotes || 5000;
  const finalShowcaseVotes = Math.max(targetVotes, activeEpisode.totalVotes || 0);
  const votesAt85 = Math.round(targetVotes * 0.85);
  const [displayedVotes, setDisplayedVotes] = useState(votesAt85);

  const sortedOptions = useMemo(() => {
    const total = activeEpisode.options.reduce((s, o) => s + o.votes, 0);
    return [...activeEpisode.options]
      .map((o) => ({
        ...o,
        pct: total > 0 ? Math.round((o.votes / total) * 100) : 0,
      }))
      .sort((a, b) => b.votes - a.votes);
  }, [activeEpisode.options]);

  const winnerOption = sortedOptions[0];

  const topFaculty = useMemo(() => {
    const list = FACULTIES.map((f) => ({
      ...f,
      score: facultyScores[f.id] ?? 0,
    })).sort((a, b) => b.score - a.score);
    const total = list.reduce((s, f) => s + f.score, 0);
    return {
      ...list[0],
      pct: total > 0 ? Math.round((list[0].score / total) * 1000) / 10 : 0,
    };
  }, [facultyScores]);

  const spotlightNotes = useMemo(() => {
    const pinned = madingList.filter((n) => n.isPinned);
    if (pinned.length >= 2) return pinned.slice(0, 2);
    const unpinned = [...madingList]
      .filter((n) => !n.isPinned)
      .sort((a, b) => b.likes - a.likes);
    return [...pinned, ...unpinned].slice(0, 2);
  }, [madingList]);

  const fireBigConfetti = useCallback(() => {
    try {
      confetti({
        particleCount: 95,
        spread: 85,
        origin: { y: 0.55 },
        colors: ['#FACC15', '#38BDF8', '#FB7185', '#34D399'],
      });
      setTimeout(() => {
        try {
          confetti({
            particleCount: 70,
            spread: 100,
            origin: { y: 0.45 },
            colors: ['#FACC15', '#34D399', '#FB7185'],
          });
        } catch {}
      }, 280);
    } catch {}
  }, []);

  const triggerStage1 = useCallback(() => {
    setStage(1);
    setBarPct(85);
    setDisplayedVotes(votesAt85);
    setTimeout(() => {
      setBarPct(100);
      setDisplayedVotes(finalShowcaseVotes);
      fireBigConfetti();
    }, 120);
  }, [finalShowcaseVotes, fireBigConfetti, votesAt85]);

  const triggerStage2 = useCallback(() => {
    setStage(2);
    setBarPct(100);
    setDisplayedVotes(finalShowcaseVotes);
    try {
      confetti({
        particleCount: 60,
        spread: 75,
        origin: { y: 0.6 },
        colors: ['#FACC15', '#FB7185', '#38BDF8'],
      });
    } catch {}
  }, [finalShowcaseVotes]);

  const triggerStage3 = useCallback(() => {
    setStage(3);
    setBarPct(100);
    setDisplayedVotes(finalShowcaseVotes);
  }, [finalShowcaseVotes]);

  const resetStandby = useCallback(() => {
    setStage(0);
    setBarPct(85);
    setDisplayedVotes(votesAt85);
  }, [votesAt85]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === '1') {
        e.preventDefault();
        triggerStage1();
      } else if (e.key === '2') {
        e.preventDefault();
        triggerStage2();
      } else if (e.key === '3') {
        e.preventDefault();
        triggerStage3();
      } else if (e.key === '0') {
        e.preventDefault();
        resetStandby();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose, resetStandby, triggerStage1, triggerStage2, triggerStage3]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Layar Rekam Episode 2 (9:16)"
      className="fixed inset-0 z-50 bg-[#0F172A] flex items-center justify-center overflow-hidden select-none"
    >
      {/* Clean Vertical 9:16 Canvas (Zero Admin Chrome!) */}
      <div className="relative w-full max-w-[405px] h-full sm:h-[95vh] sm:max-h-[860px] sm:aspect-[9/16] bg-[#FFFDF5] sm:border-[3px] sm:border-[#1E293B] sm:rounded-[28px] overflow-hidden flex flex-col justify-between p-4">
        {/* Top Show Brand Strip (Authentic In-World UI) */}
        <div className="space-y-2.5 shrink-0">
          <div className="flex items-center justify-between gap-2 bg-[#1E293B] text-white px-3.5 py-2.5 rounded-2xl border-2 border-[#1E293B] shadow-[3px_3px_0px_#FACC15]">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-[#FACC15] border-2 border-white flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5 text-[#1E293B]" strokeWidth={2.7} />
              </div>
              <div className="leading-tight min-w-0">
                <span className="font-display font-bold text-sm text-[#FACC15] block truncate">
                  KAMPUS KOMEN
                </span>
                <span className="text-[10px] font-extrabold text-slate-300 uppercase tracking-wider block">
                  Hasil Resmi Episode {activeEpisode.number}
                </span>
              </div>
            </div>

            <span className="inline-flex items-center gap-1 bg-[#34D399] text-[#1E293B] text-[10px] font-black uppercase px-2.5 py-1 rounded-full border border-white shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1E293B] animate-ping" />
              FINAL VOTE
            </span>
          </div>

          {/* Persistent Global Progress Proof Card */}
          <div className="comic-card p-3.5 bg-white space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-black uppercase tracking-wide text-slate-600">
                Total Bantuan Warga
              </span>
              <span
                className={`font-display font-bold text-xs px-2 py-0.5 rounded-full border-[1.5px] border-[#1E293B] ${
                  barPct >= 100
                    ? 'bg-[#34D399] text-[#1E293B]'
                    : 'bg-[#FEF08A] text-[#1E293B]'
                }`}
              >
                {barPct}%
              </span>
            </div>

            <div className="font-display font-bold text-xl text-[#1E293B] leading-none">
              <RollingNumber value={displayedVotes} /> Suara Terkumpul
            </div>

            <div className="h-5 w-full rounded-full bg-slate-100 border-2 border-[#1E293B] overflow-hidden p-0.5">
              <motion.div
                initial={false}
                animate={{ width: `${barPct}%` }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-campus-progress border-r-2 border-[#1E293B]"
              />
            </div>
          </div>
        </div>

        {/* Dynamic Center Stage (60fps Transitions for Keys 1 -> 2 -> 3) */}
        <div className="flex-1 flex flex-col justify-center py-3 min-h-0 overflow-hidden">
          <AnimatePresence mode="wait">
            {/* STAGE 0 or STAGE 1: 85% -> 100% Milestone Surge */}
            {(stage === 0 || stage === 1) && (
              <motion.div
                key={`rec-stage-${stage}`}
                initial={{ opacity: 0, scale: 0.92, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -12 }}
                transition={{ type: 'spring', stiffness: 340, damping: 26 }}
                className="space-y-3"
              >
                <div
                  className={`comic-card p-5 text-center space-y-3 ${
                    stage === 1
                      ? 'bg-gradient-to-br from-[#FACC15] via-[#FEF08A] to-[#34D399]'
                      : 'bg-gradient-to-br from-[#E0F2FE] via-[#FFFDF5] to-[#FEF9C3]'
                  }`}
                >
                  <div className="w-16 h-16 rounded-2xl bg-white border-[2.5px] border-[#1E293B] shadow-[3px_3px_0px_#1E293B] mx-auto flex items-center justify-center">
                    {stage === 1 ? (
                      <Trophy className="w-9 h-9 text-[#1E293B]" strokeWidth={2.5} />
                    ) : (
                      <Flame className="w-9 h-9 text-[#E11D48] animate-bounce" strokeWidth={2.5} />
                    )}
                  </div>

                  <span className="comic-badge bg-[#1E293B] text-[#FACC15] mx-auto">
                    {stage === 1
                      ? 'TARGET 100% TEMBUS!'
                      : `EPISODE ${activeEpisode.number} • DETIK PENENTUAN`}
                  </span>

                  <h2 className="font-display font-bold text-2xl text-[#1E293B] leading-tight">
                    {stage === 1
                      ? `${new Intl.NumberFormat('id-ID').format(
                          finalShowcaseVotes
                        )} SUARA WARGA RESMI TERKUMPUL!`
                      : activeEpisode.title}
                  </h2>

                  <p className="text-xs font-extrabold text-[#1E293B]/85 leading-relaxed">
                    {stage === 1
                      ? 'Seluruh kampus kompak turun tangan menyelamatkan nasib Raka di Gedung GKB!'
                      : 'Suara warga Kampus Komen mengalir deras menentukan alur cerita berikutnya!'}
                  </p>
                </div>
              </motion.div>
            )}

            {/* STAGE 2: Dramatic Winner Option Reveal */}
            {stage === 2 && winnerOption && (
              <motion.div
                key="rec-stage-2"
                initial={{ opacity: 0, scale: 0.88, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -12 }}
                transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                className="space-y-3"
              >
                <div className="comic-card p-4 bg-gradient-to-br from-[#FACC15] via-[#FEF9C3] to-[#FFFDF5] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 bg-[#1E293B] text-[#FACC15] text-[11px] font-black uppercase px-3 py-1 rounded-full">
                      <Crown className="w-3.5 h-3.5 fill-[#FACC15]" />
                      PEMENANG VOTING RESMI
                    </span>
                    <span className="bg-[#FB7185] text-white font-display font-bold text-xs px-2.5 py-0.5 rounded-full border-2 border-[#1E293B]">
                      OPSI {winnerOption.code}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 bg-white p-3.5 rounded-2xl border-[2.5px] border-[#1E293B] shadow-[3px_3px_0px_#1E293B]">
                    <div className="bg-[#34D399] border-2 border-[#1E293B] rounded-2xl px-3 py-2 text-center shrink-0">
                      <span className="font-display font-bold text-3xl text-[#1E293B] leading-none block">
                        {winnerOption.pct}%
                      </span>
                      <span className="text-[9.5px] font-black uppercase text-[#1E293B]">
                         Terbanyak
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="font-display font-bold text-base text-[#1E293B] leading-snug">
                        {winnerOption.title}
                      </p>
                      <p className="text-[11px] font-extrabold text-slate-500 mt-1">
                        {new Intl.NumberFormat('id-ID').format(
                          winnerOption.votes
                        )}{' '}
                        suara memilih opsi ini!
                      </p>
                    </div>
                  </div>

                  {/* Runner-Up Mini Breakdown */}
                  <div className="space-y-1.5 pt-1">
                    {sortedOptions.slice(1).map((opt) => (
                      <div
                        key={opt.id}
                        className="bg-white/90 border-[1.5px] border-[#1E293B] rounded-xl px-3 py-1.5 flex items-center justify-between gap-2 text-xs font-bold"
                      >
                        <span className="truncate text-[#1E293B]">
                          Opsi {opt.code}: {opt.title}
                        </span>
                        <span className="font-display font-bold text-[#1E293B] shrink-0">
                          {opt.pct}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* STAGE 3: Spotlight Fakultas Juara #1 + 2 Pinned Mading Notes */}
            {stage === 3 && (
              <motion.div
                key="rec-stage-3"
                initial={{ opacity: 0, scale: 0.92, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -12 }}
                transition={{ type: 'spring', stiffness: 340, damping: 26 }}
                className="space-y-2.5"
              >
                {/* Spotlight Fakultas Juara #1 */}
                <div className="comic-card p-3.5 bg-[#FEF08A] space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 bg-[#1E293B] text-[#FACC15] text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                      <Crown className="w-3 h-3 fill-[#FACC15]" />
                      FAKULTAS JUARA #1
                    </span>
                    <span className="font-mono text-xs font-black text-[#1E293B]">
                      🥇 {new Intl.NumberFormat('id-ID').format(topFaculty.score)} Poin ({topFaculty.pct}%)
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      style={{
                        backgroundColor: topFaculty.color,
                        color: topFaculty.badgeText,
                      }}
                      className="w-10 h-10 rounded-xl border-2 border-[#1E293B] flex items-center justify-center text-lg shrink-0 shadow-[2px_2px_0px_#1E293B]"
                    >
                      {topFaculty.icon}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-display font-bold text-lg text-[#1E293B] leading-tight truncate">
                        Fakultas {topFaculty.name}
                      </h3>
                      <p className="text-[11px] font-extrabold text-slate-700 truncate">
                        Kubu paling kompak mendominasi voting!
                      </p>
                    </div>
                  </div>
                </div>

                {/* 2 Pinned Sticky Notes Mading */}
                <div className="space-y-2">
                  {spotlightNotes.length === 0 ? (
                    <div className="rounded-2xl border-[2.5px] border-[#1E293B] bg-white p-3.5 text-center">
                      <p className="font-display font-bold text-xs text-[#1E293B]">
                        Belum ada catatan Mading yang masuk / di-pin untuk episode ini.
                      </p>
                    </div>
                  ) : (
                    spotlightNotes.map((note, idx) => {
                      const fac =
                        FACULTIES.find((f) => f.id === note.facultyId) ||
                        FACULTIES[0];
                      return (
                        <div
                          key={note.id}
                          style={{
                            backgroundColor:
                              idx === 0 ? '#BAE6FD' : '#FBCFE8',
                          }}
                          className="rounded-2xl border-[2.5px] border-[#1E293B] shadow-[3px_3px_0px_#1E293B] p-3 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="w-8 h-8 rounded-full border-2 border-[#1E293B] overflow-hidden shrink-0">
                                <AvatarIllustration
                                  avatarId={note.avatarId}
                                  bgColor={note.avatarBg}
                                  rounded="40"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="font-display font-bold text-xs text-[#1E293B] truncate">
                                  {note.username}
                                </p>
                                <span
                                  style={{
                                    backgroundColor: fac.color,
                                    color: fac.badgeText,
                                  }}
                                  className="inline-block text-[9px] font-black px-1.5 py-0.2 rounded-full border border-[#1E293B]"
                                >
                                  {fac.shortName}
                                </span>
                              </div>
                            </div>

                            <span className="bg-[#1E293B] text-[#FACC15] text-[9px] font-black uppercase px-2 py-0.5 rounded-full shrink-0">
                              MASUK VIDEO!
                            </span>
                          </div>

                          <p className="text-xs font-bold text-[#1E293B] leading-snug line-clamp-3">
                            &ldquo;{note.content}&rdquo;
                          </p>
                        </div>
                      );
                    })
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Clean In-World Footer Strip + Ultra-Subtle Hidden Touch Hotspots in Corner */}
        <div className="pt-2 border-t-2 border-dashed border-slate-300 flex items-center justify-between gap-2 shrink-0">
          <span className="font-display font-bold text-xs text-[#1E293B]">
            🌐 kampuskomen.id • Cek Link di Bio!
          </span>

          {/* Hidden subtle corner triggers (for touch phones without physical keyboard) */}
          <div className="flex items-center gap-1 opacity-15 hover:opacity-95 focus-within:opacity-95 transition-opacity">
            <button
              type="button"
              onClick={triggerStage1}
              aria-label="Scene 1 Progress 100%"
              className="w-7 h-7 rounded-md bg-slate-200 text-[10px] font-mono font-bold text-[#1E293B]"
            >
              1
            </button>
            <button
              type="button"
              onClick={triggerStage2}
              aria-label="Scene 2 Pemenang Voting"
              className="w-7 h-7 rounded-md bg-slate-200 text-[10px] font-mono font-bold text-[#1E293B]"
            >
              2
            </button>
            <button
              type="button"
              onClick={triggerStage3}
              aria-label="Scene 3 Fakultas dan Mading"
              className="w-7 h-7 rounded-md bg-slate-200 text-[10px] font-mono font-bold text-[#1E293B]"
            >
              3
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Keluar Layar Rekam"
              className="w-7 h-7 rounded-md bg-rose-200 text-[10px] font-mono font-bold text-[#1E293B]"
            >
              ×
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const TIMER_PRESETS = [
  { label: '12 Jam', minutes: 12 * 60 },
  { label: '1 Hari', minutes: 24 * 60 },
  { label: '2 Hari', minutes: 48 * 60 },
  { label: '3 Hari', minutes: 72 * 60 },
  { label: '5 Hari', minutes: 120 * 60 },
  { label: '7 Hari (Default)', minutes: 168 * 60, isDefault: true },
  { label: '14 Hari', minutes: 336 * 60 },
];

function toLocalDateTimeInputValue(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  if (!Number.isFinite(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function formatEndsAtId(isoString) {
  if (!isoString) return '-';
  const d = new Date(isoString);
  if (!Number.isFinite(d.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

function PublishedResultAdminItem({ item, onManage }) {
  const [tiktok, setTiktok] = useState(item.tiktokUrl || '');
  const [youtube, setYoutube] = useState(item.youtubeUrl || '');

  useEffect(() => {
    setTiktok(item.tiktokUrl || '');
    setYoutube(item.youtubeUrl || '');
  }, [item.tiktokUrl, item.youtubeUrl]);

  return (
    <div
      className={`p-3.5 rounded-2xl border-2 border-[#1E293B] space-y-3 ${
        item.isPublished ? 'bg-[#FEF9C3]/65' : 'bg-slate-100'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] font-black bg-[#1E293B] text-[#FACC15] px-2 py-0.5 rounded">
              EPISODE {item.episodeNumber}
            </span>
            <span
              className={`text-[10px] font-black px-2 py-0.5 rounded-full border border-[#1E293B] ${
                item.isPublished
                  ? 'bg-[#34D399] text-[#1E293B]'
                  : 'bg-slate-300 text-slate-700'
              }`}
            >
              {item.isPublished ? 'DITAMPILKAN DI PUBLIK' : 'DISEMBUNYIKAN'}
            </span>
            <span className="text-[10.5px] font-bold text-slate-600">
              • {new Intl.NumberFormat('id-ID').format(item.totalVotes || 0)}{' '}
              suara • Pemenang: Opsi {item.winnerOption?.code || 'A'} (
              {item.winnerOption?.pct || 0}%)
            </span>
          </div>
          <p className="font-display font-bold text-sm text-[#1E293B] leading-snug">
            {item.title}
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            onManage({
              episodeId: item.episodeId,
              isPublished: !item.isPublished,
            })
          }
          className={`comic-btn px-3 py-2 text-xs font-black shrink-0 ${
            item.isPublished
              ? 'bg-white text-[#BE123C]'
              : 'bg-[#34D399] text-[#1E293B]'
          }`}
        >
          {item.isPublished ? (
            <>
              <EyeOff className="w-3.5 h-3.5" />
              <span>Sembunyikan</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5" />
              <span>Tampilkan di Publik</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <input
          type="url"
          value={tiktok}
          onChange={(e) => setTiktok(e.target.value)}
          placeholder="Link Video Hasil di TikTok"
          className="comic-input text-xs py-2 px-3 min-h-[40px]"
        />
        <input
          type="url"
          value={youtube}
          onChange={(e) => setYoutube(e.target.value)}
          placeholder="Link Video Hasil di YouTube"
          className="comic-input text-xs py-2 px-3 min-h-[40px]"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={() =>
            onManage({
              episodeId: item.episodeId,
              isPublished: item.isPublished,
              tiktokUrl: tiktok,
              youtubeUrl: youtube,
            })
          }
          className="comic-btn bg-[#1E293B] hover:bg-slate-800 text-[#FACC15] px-3.5 py-2 text-xs font-black"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Simpan Link Video Hasil</span>
        </button>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const {
    isAdminMode,
    verifyAdminPin,
    exitAdmin,
    activeEpisode,
    facultyScores,
    publishedResults,
    countdownFormatted,
    buildings,
    isCinematic,
    setIsCinematic,
    switchEpisodePreset,
    advanceEpisodeAndPublish,
    publishCurrentEpisodeResult,
    managePublishedResult,
    triggerMissionComplete,
    updateEpisodeConfig,
    setEpisodeTimer,
    madingList,
    togglePinMading,
    deleteMadingNote,
    resetDemo,
  } = useCampus();

  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [adminTab, setAdminTab] = useState('record'); // 'record' | 'episode' | 'mading'

  // Flexible Timer Controls State (Default 3 Hari = 3 days, 0 hours, 0 minutes)
  const initialDur =
    activeEpisode.durationMinutes || DEFAULT_EPISODE_DURATION_MINUTES;
  const [timerDays, setTimerDays] = useState(() =>
    Math.floor(initialDur / 1440)
  );
  const [timerHours, setTimerHours] = useState(() =>
    Math.floor((initialDur % 1440) / 60)
  );
  const [timerMins, setTimerMins] = useState(() => initialDur % 60);
  const [exactDeadline, setExactDeadline] = useState(() =>
    toLocalDateTimeInputValue(activeEpisode.endsAt)
  );

  // Episode Real-time Form State (synced whenever activeEpisode changes)
  const [epTitle, setEpTitle] = useState(activeEpisode.title);
  const [epSummary, setEpSummary] = useState(activeEpisode.summary);
  const [epBuildingId, setEpBuildingId] = useState(
    activeEpisode.crisisBuildingId
  );
  const [epTarget, setEpTarget] = useState(activeEpisode.targetVotes);
  const [epTiktokUrl, setEpTiktokUrl] = useState(
    activeEpisode.tiktokUrl || 'https://www.tiktok.com/@kampuskomen'
  );
  const [epYoutubeUrl, setEpYoutubeUrl] = useState(
    activeEpisode.youtubeUrl || 'https://www.youtube.com/@kampuskomen'
  );
  const [optAText, setOptAText] = useState(
    activeEpisode.options[0]?.title || ''
  );
  const [optBText, setOptBText] = useState(
    activeEpisode.options[1]?.title || ''
  );
  const [optCText, setOptCText] = useState(
    activeEpisode.options[2]?.title || ''
  );

  useEffect(() => {
    setEpTitle(activeEpisode.title);
    setEpSummary(activeEpisode.summary);
    setEpBuildingId(activeEpisode.crisisBuildingId);
    setEpTarget(activeEpisode.targetVotes);
    setEpTiktokUrl(
      activeEpisode.tiktokUrl || 'https://www.tiktok.com/@kampuskomen'
    );
    setEpYoutubeUrl(
      activeEpisode.youtubeUrl || 'https://www.youtube.com/@kampuskomen'
    );
    setOptAText(activeEpisode.options[0]?.title || '');
    setOptBText(activeEpisode.options[1]?.title || '');
    setOptCText(activeEpisode.options[2]?.title || '');

    const dur =
      activeEpisode.durationMinutes || DEFAULT_EPISODE_DURATION_MINUTES;
    setTimerDays(Math.floor(dur / 1440));
    setTimerHours(Math.floor((dur % 1440) / 60));
    setTimerMins(dur % 60);
    setExactDeadline(toLocalDateTimeInputValue(activeEpisode.endsAt));
  }, [activeEpisode]);

  const handleApplyDurationTimer = (e) => {
    e.preventDefault();
    const d = Math.max(0, Math.min(30, Number(timerDays) || 0));
    const h = Math.max(0, Math.min(23, Number(timerHours) || 0));
    const m = Math.max(0, Math.min(59, Number(timerMins) || 0));
    const totalMinutes = d * 1440 + h * 60 + m;
    if (totalMinutes < 1) return;
    const parts = [];
    if (d > 0) parts.push(`${d} Hari`);
    if (h > 0) parts.push(`${h} Jam`);
    if (m > 0) parts.push(`${m} Menit`);
    setEpisodeTimer({
      minutes: totalMinutes,
      label: parts.join(' '),
    });
  };

  const handleApplyExactDeadline = (e) => {
    e.preventDefault();
    if (!exactDeadline) return;
    setEpisodeTimer({
      exactEndsAt: new Date(exactDeadline).toISOString(),
      label: formatEndsAtId(new Date(exactDeadline).toISOString()),
    });
  };

  const handleUnlock = (e) => {
    e.preventDefault();
    const ok = verifyAdminPin(pin);
    if (!ok) {
      setError('PIN salah! Default PIN kreator: 202601');
    } else {
      setError('');
      setPin('');
    }
  };

  const handleSaveEpisodeForm = (e) => {
    e.preventDefault();
    updateEpisodeConfig({
      title: epTitle,
      summary: epSummary,
      crisisBuildingId: epBuildingId,
      targetVotes: epTarget,
      tiktokUrl: epTiktokUrl,
      youtubeUrl: epYoutubeUrl,
      optionTitles: [optAText, optBText, optCText],
    });
  };

  // Fullscreen 9:16 Recording Mode
  if (isAdminMode && isCinematic) {
    return (
      <CinematicRecordingScreen onClose={() => setIsCinematic(false)} />
    );
  }

  // PIN Protection Gate (default: 202601)
  if (!isAdminMode) {
    return (
      <div className="max-w-md mx-auto py-6 sm:py-10">
        <form
          onSubmit={handleUnlock}
          className="comic-card p-5 bg-white space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#FACC15] border-[2.5px] border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B] flex items-center justify-center shrink-0">
              <Lock className="w-6 h-6 text-[#1E293B]" strokeWidth={2.6} />
            </div>
            <div>
              <span className="font-mono text-[10px] font-bold bg-[#1E293B] text-[#FACC15] px-2 py-0.5 rounded">
                AREA RAHASIA KREATOR
              </span>
              <h1 className="font-display font-bold text-xl text-[#1E293B] mt-0.5">
                Creator Studio (/admin)
              </h1>
            </div>
          </div>

          <p className="text-xs font-semibold text-slate-600 leading-relaxed">
            Masukkan PIN Kreator untuk membuka Layar Rekam 9:16 (TikTok &amp; YouTube Shorts), preset perpindahan Episode 2, dan moderasi Mading.
          </p>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-pin-input"
              className="block text-xs font-black uppercase text-[#1E293B]"
            >
              PIN Kreator
            </label>
            <input
              id="admin-pin-input"
              type="password"
              inputMode="numeric"
              placeholder="Masukkan PIN (default: 202601)"
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError('');
              }}
              className="comic-input px-3.5 py-3 text-sm font-bold min-h-[44px]"
            />
            {error && (
              <p className="text-xs font-extrabold text-[#E11D48]">{error}</p>
            )}
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => exitAdmin('map')}
              className="comic-btn bg-white hover:bg-slate-100 px-4 py-2.5 text-xs font-black"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>
            <button
              type="submit"
              className="flex-1 comic-btn bg-[#34D399] hover:bg-emerald-400 text-[#1E293B] py-2.5 text-xs sm:text-sm font-black"
            >
              <span>Buka Creator Studio</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  const pinnedNotesCount = madingList.filter((n) => n.isPinned).length;
  const adminOptTotal = activeEpisode.options.reduce(
    (sum, o) => sum + Number(o.votes || 0),
    0
  );
  const adminTopFaculty = [...FACULTIES]
    .map((f) => ({ ...f, score: Number(facultyScores?.[f.id] ?? 0) }))
    .sort((a, b) => b.score - a.score)[0];

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Studio Top Bar */}
      <section className="comic-card p-4 sm:p-5 bg-[#1E293B] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 bg-[#34D399] text-[#1E293B] text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" strokeWidth={2.6} />
              CREATOR STUDIO AKTIF
            </span>
            <span className="inline-flex items-center gap-1 bg-slate-800 text-slate-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-slate-600">
              <Database className="w-3 h-3 text-[#38BDF8]" />
              {getStorageModeLabel()}
            </span>
          </div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-[#FACC15]">
            Dashboard Produksi Konten (TikTok &amp; YouTube) — {activeEpisode.pillLabel}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => exitAdmin('map')}
          className="comic-btn bg-[#FACC15] hover:bg-yellow-400 text-[#1E293B] px-4 py-2.5 text-xs font-black shrink-0"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={2.8} />
          <span>Lihat Peta Publik</span>
        </button>
      </section>

      {/* Creator-Only Secret Vote Breakdown + Persistent Global Timer */}
      <section className="comic-card p-4 bg-white grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-2xl border-2 border-[#1E293B] bg-[#FFFDF5] space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-slate-700">
              <Lock className="w-4 h-4 text-[#2563EB]" />
              Rekap Suara Rahasia (Khusus Admin)
            </span>
            <span className="text-[10px] font-black px-2 py-0.5 rounded-full border border-[#1E293B] bg-[#1E293B] text-[#FACC15]">
              TERSEMBUNYI DARI PUBLIK
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <p className="font-display font-bold text-2xl text-[#1E293B]">
              {new Intl.NumberFormat('id-ID').format(activeEpisode.totalVotes)}{' '}
              Suara Masuk
            </p>
            <span className="text-[11px] font-extrabold text-slate-500">
              Tanpa batas maksimal
            </span>
          </div>

          {/* Live per-option secret tally visible ONLY in /admin */}
          <div className="space-y-1.5 pt-1 border-t border-slate-200">
            {activeEpisode.options.map((opt) => {
              const pct =
                adminOptTotal > 0
                  ? Math.round((opt.votes / adminOptTotal) * 1000) / 10
                  : 0;
              return (
                <div key={opt.id} className="space-y-0.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold text-[#1E293B]">
                    <span className="truncate">
                      Opsi {opt.code}: {opt.title}
                    </span>
                    <span className="font-mono shrink-0">
                      {new Intl.NumberFormat('id-ID').format(opt.votes)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 border border-[#1E293B] overflow-hidden">
                    <div
                      style={{
                        width: `${Math.min(100, pct)}%`,
                        backgroundColor: opt.color,
                      }}
                      className="h-full rounded-full transition-all duration-300"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-3.5 rounded-2xl border-2 border-[#1E293B] bg-[#FFFDF5] flex flex-col justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-slate-600">
                <Clock className="w-4 h-4 text-[#E11D48]" />
                Timer Episode Global (Default 7 Hari)
              </span>
              <button
                type="button"
                onClick={() => setAdminTab('episode')}
                className="text-[10.5px] font-black bg-[#FACC15] hover:bg-yellow-400 text-[#1E293B] px-2.5 py-0.5 rounded-full border border-[#1E293B]"
              >
                Atur Waktu →
              </button>
            </div>
            <p className="font-display font-bold text-2xl text-[#1E293B]">
              {countdownFormatted}
            </p>
            <p className="text-[11px] font-bold text-slate-600">
              Penutupan: {formatEndsAtId(activeEpisode.endsAt)} • Publik hanya melihat sisa waktu ini.
            </p>
          </div>

          {adminTopFaculty && (
            <div className="p-2.5 rounded-xl bg-[#FEF9C3] border border-[#1E293B] flex items-center justify-between gap-2 text-xs font-extrabold text-[#1E293B]">
              <span className="truncate">
                🏆 Fakultas Memimpin Sementara: {adminTopFaculty.icon}{' '}
                {adminTopFaculty.name}
              </span>
              <span className="font-mono shrink-0">
                {new Intl.NumberFormat('id-ID').format(adminTopFaculty.score)}{' '}
                poin
              </span>
            </div>
          )}
        </div>
      </section>

      {/* 3 Creator Studio Tabs */}
      <div
        role="tablist"
        aria-label="Tab Creator Studio"
        className="grid grid-cols-1 sm:grid-cols-3 gap-2"
      >
        {ADMIN_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = adminTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setAdminTab(tab.id)}
              className={`comic-btn px-3.5 py-3 text-xs sm:text-sm font-black justify-start sm:justify-center ${
                active
                  ? 'bg-[#FACC15] text-[#1E293B]'
                  : 'bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={2.6} />
              <span className="sm:hidden">{tab.shortLabel}</span>
              <span className="hidden sm:inline truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* === TAB 1: MODE REKAM TIKTOK (RESOLUSI VIDEO 2 - 9:16) === */}
      {adminTab === 'record' && (
        <section className="comic-card p-4 sm:p-6 bg-gradient-to-br from-[#FEF9C3] via-[#FFFDF5] to-[#E0F2FE] space-y-4">
          <div className="space-y-1.5">
            <span className="comic-badge bg-[#FB7185] text-white">
              <Clapperboard className="w-3.5 h-3.5" strokeWidth={2.6} />
              INTRO VIDEO 2 (00–12 DETIK)
            </span>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1E293B]">
              Mode Rekam 9:16 — TikTok &amp; YouTube Shorts
            </h2>
            <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
              Membuka kanvas vertikal 9:16 bersih tanpa tombol admin. Siapkan perekam layar (OBS / HP), lalu tekan tombol angka di keyboard sesuai irama Voiceover Video 2!
            </p>
          </div>

          {/* Shortcut Cheat-Sheet Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-white border-2 border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B] space-y-1">
              <span className="inline-block font-mono font-black text-xs bg-[#1E293B] text-[#FACC15] px-2.5 py-0.5 rounded-md">
                Tekan Tombol 1
              </span>
              <p className="font-display font-bold text-sm text-[#1E293B]">
                Progress 85% → 100% + Confetti
              </p>
              <p className="text-xs font-semibold text-slate-600">
                Bar melesat penuh ke {new Intl.NumberFormat('id-ID').format(activeEpisode.targetVotes)} suara disertai ledakan confetti.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border-2 border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B] space-y-1">
              <span className="inline-block font-mono font-black text-xs bg-[#1E293B] text-[#38BDF8] px-2.5 py-0.5 rounded-md">
                Tekan Tombol 2
              </span>
              <p className="font-display font-bold text-sm text-[#1E293B]">
                Reveal Dramatis Pemenang Voting
              </p>
              <p className="text-xs font-semibold text-slate-600">
                Menampilkan Opsi Pemenang dengan persentase akhir besar &amp; jelas.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-white border-2 border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B] space-y-1">
              <span className="inline-block font-mono font-black text-xs bg-[#1E293B] text-[#34D399] px-2.5 py-0.5 rounded-md">
                Tekan Tombol 3
              </span>
              <p className="font-display font-bold text-sm text-[#1E293B]">
                Fakultas Juara #1 + 2 Mading Pin
              </p>
              <p className="text-xs font-semibold text-slate-600">
                Spotlight Fakultas #1 dan {Math.min(2, Math.max(2, pinnedNotesCount))} kutipan Mading terlucu untuk VO.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setIsCinematic(true)}
              className="flex-1 comic-btn bg-[#FB7185] hover:bg-[#F43F5E] text-white py-3.5 px-5 text-xs sm:text-sm font-black uppercase tracking-wide"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>BUKA LAYAR REKAM EPISODE 2 (9:16)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                triggerMissionComplete({
                  completed: !activeEpisode.isCompleted,
                });
                if (!activeEpisode.isCompleted) {
                  exitAdmin('mission');
                }
              }}
              className="comic-btn bg-white hover:bg-slate-100 text-[#1E293B] py-3.5 px-4 text-xs font-black"
            >
              <Sparkles className="w-4 h-4 text-[#10B981]" />
              <span>
                {activeEpisode.isCompleted
                  ? 'Sembunyikan Banner Pemenang'
                  : 'Tampilkan Banner Pemenang di Publik'}
              </span>
            </button>
          </div>

          <p className="text-[11px] font-bold text-slate-600">
            Tips: Tekan <kbd className="px-1.5 py-0.5 bg-white border border-[#1E293B] rounded font-mono">0</kbd> untuk ulang dari 85%, atau <kbd className="px-1.5 py-0.5 bg-white border border-[#1E293B] rounded font-mono">ESC</kbd> untuk keluar dari layar rekam.
          </p>
        </section>
      )}

      {/* === TAB 2: MANAJEMEN EPISODE, PENGATURAN TIMER & PUBLIKASI HASIL === */}
      {adminTab === 'episode' && (
        <div className="space-y-4">
          {/* 1. PENGATURAN WAKTU VOTING (TIMER LANGSUNG — DEFAULT 3 HARI) */}
          <section className="comic-card p-4 sm:p-5 bg-gradient-to-br from-[#E0F2FE] via-[#FFFDF5] to-[#FEF9C3] space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <span className="comic-badge bg-[#1E293B] text-[#FACC15]">
                  <CalendarClock className="w-3.5 h-3.5" strokeWidth={2.6} />
                  KONTROL WAKTU VOTING LIVE
                </span>
                <h2 className="font-display font-bold text-lg sm:text-xl text-[#1E293B]">
                  Atur Waktu Voting Episode Aktif (Default: 7 Hari)
                </h2>
                <p className="text-xs font-semibold text-slate-700">
                  Sisa waktu saat ini:{' '}
                  <strong className="text-[#1E293B]">
                    {countdownFormatted}
                  </strong>{' '}
                  (berakhir {formatEndsAtId(activeEpisode.endsAt)}). Perubahan langsung tersinkron ke semua HP penonton!
                </p>
              </div>
            </div>

            {/* Quick 1-Click Presets */}
            <div className="space-y-1.5">
              <span className="block text-[11px] font-black uppercase text-[#1E293B]">
                Pilih Cepat Durasi Timer (1 Klik)
              </span>
              <div className="flex flex-wrap gap-2">
                {TIMER_PRESETS.map((preset) => (
                  <button
                    key={preset.minutes}
                    type="button"
                    onClick={() =>
                      setEpisodeTimer({
                        minutes: preset.minutes,
                        label: preset.label,
                      })
                    }
                    className={`comic-btn px-3.5 py-2 text-xs font-black ${
                      preset.isDefault
                        ? 'bg-[#FACC15] hover:bg-yellow-400 text-[#1E293B]'
                        : 'bg-white hover:bg-slate-50 text-[#1E293B]'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Duration (Hari / Jam / Menit) + Exact Date-Time Picker */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
              <form
                onSubmit={handleApplyDurationTimer}
                className="p-3.5 rounded-2xl bg-white border-2 border-[#1E293B] space-y-2.5"
              >
                <span className="block text-xs font-black uppercase text-[#1E293B]">
                  Atur Durasi Kustom (Hari / Jam / Menit)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label
                      htmlFor="timer-days-input"
                      className="block text-[10.5px] font-extrabold text-slate-600 mb-1"
                    >
                      Hari
                    </label>
                    <input
                      id="timer-days-input"
                      type="number"
                      min={0}
                      max={30}
                      value={timerDays}
                      onChange={(e) => setTimerDays(e.target.value)}
                      className="comic-input py-2 px-2.5 text-sm font-bold min-h-[42px]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="timer-hours-input"
                      className="block text-[10.5px] font-extrabold text-slate-600 mb-1"
                    >
                      Jam
                    </label>
                    <input
                      id="timer-hours-input"
                      type="number"
                      min={0}
                      max={23}
                      value={timerHours}
                      onChange={(e) => setTimerHours(e.target.value)}
                      className="comic-input py-2 px-2.5 text-sm font-bold min-h-[42px]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="timer-mins-input"
                      className="block text-[10.5px] font-extrabold text-slate-600 mb-1"
                    >
                      Menit
                    </label>
                    <input
                      id="timer-mins-input"
                      type="number"
                      min={0}
                      max={59}
                      value={timerMins}
                      onChange={(e) => setTimerMins(e.target.value)}
                      className="comic-input py-2 px-2.5 text-sm font-bold min-h-[42px]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full comic-btn bg-[#34D399] hover:bg-emerald-400 text-[#1E293B] py-2.5 text-xs font-black"
                >
                  <Check className="w-3.5 h-3.5" strokeWidth={3} />
                  <span>Terapkan Durasi Hitung Mundur</span>
                </button>
              </form>

              <form
                onSubmit={handleApplyExactDeadline}
                className="p-3.5 rounded-2xl bg-white border-2 border-[#1E293B] flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-1.5">
                  <label
                    htmlFor="timer-exact-input"
                    className="block text-xs font-black uppercase text-[#1E293B]"
                  >
                    Atau Pilih Tanggal &amp; Jam Penutupan Spesifik
                  </label>
                  <input
                    id="timer-exact-input"
                    type="datetime-local"
                    value={exactDeadline}
                    onChange={(e) => setExactDeadline(e.target.value)}
                    className="comic-input py-2 px-3 text-xs sm:text-sm font-bold min-h-[42px]"
                  />
                  <p className="text-[10.5px] font-semibold text-slate-500">
                    Cocok jika kamu ingin voting ditutup tepat di hari &amp; jam tertentu sebelum upload video baru.
                  </p>
                </div>
                <button
                  type="submit"
                  className="w-full comic-btn bg-[#38BDF8] hover:bg-sky-400 text-[#1E293B] py-2.5 text-xs font-black"
                >
                  <CalendarClock className="w-3.5 h-3.5" />
                  <span>Set Tanggal &amp; Jam Penutupan</span>
                </button>
              </form>
            </div>
          </section>

          {/* 2. SIKLUS EPISODE, PUBLIKASI HASIL RESMI & RESET PERCOBAAN */}
          <section className="comic-card p-4 sm:p-5 bg-white space-y-3.5">
            <h2 className="font-display font-bold text-lg text-[#1E293B] flex items-center gap-2">
              <Radio className="w-5 h-5 text-[#E11D48]" strokeWidth={2.6} />
              Perpindahan Episode, Publikasi Hasil &amp; Ulangi Voting
            </h2>
            <p className="text-xs font-semibold text-slate-600 leading-relaxed">
              Saat voting Episode 1 selesai dan kamu siap lanjut ke Episode 2, gunakan tombol hijau di bawah agar <strong>hasil resmi Episode 1 otomatis dipublikasikan</strong> di halaman web sementara voting Episode 2 dimulai dari 0 dengan timer 7 hari!
            </p>

            {/* Primary Publish & Start Episode 2 Action */}
            <div className="p-3.5 rounded-2xl bg-[#ECFDF5] border-2 border-[#1E293B] space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-black text-[#065F46]">
                <Trophy className="w-4 h-4" />
                <span>SELESAIKAN VOTING &amp; PUBLIKASIKAN HASIL</span>
              </div>
              <button
                type="button"
                onClick={() =>
                  advanceEpisodeAndPublish({
                    targetEpisodeNumber: activeEpisode.number === 1 ? 2 : 1,
                    publishPrevious: true,
                    durationMinutes: DEFAULT_EPISODE_DURATION_MINUTES,
                  })
                }
                className="w-full comic-btn bg-[#34D399] hover:bg-emerald-400 text-[#1E293B] py-3.5 px-4 text-xs sm:text-sm font-black"
              >
                <Trophy className="w-4 h-4 shrink-0" />
                <span>
                  {activeEpisode.number === 1
                    ? 'Selesaikan Episode 1, Publikasikan Hasilnya & Mulai Episode 2 (7 Hari)'
                    : 'Publikasikan Hasil Episode 2 & Mulai Siklus Baru Episode 1 (7 Hari)'}
                </span>
              </button>
            </div>

            {/* Reset Trial Votes (Without Publishing) + Manual Preset Switch */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() =>
                  advanceEpisodeAndPublish({
                    targetEpisodeNumber: activeEpisode.number,
                    publishPrevious: false,
                    durationMinutes:
                      activeEpisode.durationMinutes ||
                      DEFAULT_EPISODE_DURATION_MINUTES,
                  })
                }
                className="comic-btn bg-[#FEF08A] hover:bg-yellow-300 text-[#1E293B] py-3 px-4 text-xs font-black"
              >
                <RotateCcw className="w-4 h-4 shrink-0" />
                <span>
                  Ulangi Voting Episode {activeEpisode.number} ke 0 Suara (Hapus Percobaan)
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  switchEpisodePreset(activeEpisode.number === 1 ? 2 : 1)
                }
                className="comic-btn bg-white hover:bg-slate-100 text-[#1E293B] py-3 px-4 text-xs font-black"
              >
                <Flame className="w-4 h-4 text-[#E11D48] shrink-0" />
                <span>
                  {activeEpisode.number === 1
                    ? 'Pindah ke Preset Episode 2'
                    : 'Kembali ke Preset Episode 1'}
                </span>
              </button>
            </div>

            <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-600">
                Ingin mereset cache KTM lokal di browser ini saja?
              </span>
              <button
                type="button"
                onClick={resetDemo}
                className="comic-btn bg-[#FFF1F2] hover:bg-rose-100 text-[#BE123C] px-3.5 py-2 text-xs font-black"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Hapus Cache KTM Perangkat Ini</span>
              </button>
            </div>
          </section>

          {/* 3. KELOLA ARSIP HASIL VOTING YANG DIPUBLIKASIKAN */}
          <section className="comic-card p-4 sm:p-5 bg-white space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display font-bold text-lg text-[#1E293B] flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-[#EAB308]" />
                  Arsip Hasil Voting yang Dipublikasikan (
                  {publishedResults.length})
                </h2>
                <p className="text-xs font-semibold text-slate-600">
                  Atur visibilitas hasil episode sebelumnya di halaman publik dan masukkan link video hasil penyelesaiannya.
                </p>
              </div>
              <button
                type="button"
                onClick={() => publishCurrentEpisodeResult()}
                className="comic-btn bg-[#E0F2FE] hover:bg-sky-200 text-[#1E293B] px-3.5 py-2 text-xs font-black"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Snapshot Hasil Ep {activeEpisode.number}</span>
              </button>
            </div>

            {publishedResults.length === 0 ? (
              <div className="p-4 rounded-2xl bg-[#FFFDF5] border-2 border-dashed border-slate-300 text-xs font-semibold text-slate-600">
                Belum ada hasil episode sebelumnya yang dipublikasikan. Hasil Episode 1 akan otomatis muncul di sini &amp; di web publik begitu kamu menekan tombol <strong>&ldquo;Selesaikan Episode 1, Publikasikan Hasilnya &amp; Mulai Episode 2&rdquo;</strong>.
              </div>
            ) : (
              <div className="space-y-2.5">
                {publishedResults.map((item) => (
                  <PublishedResultAdminItem
                    key={item.episodeId}
                    item={item}
                    onManage={managePublishedResult}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Real-Time Episode Editor Form */}
          <form
            onSubmit={handleSaveEpisodeForm}
            className="comic-card p-4 sm:p-5 bg-white space-y-4"
          >
            <h2 className="font-display font-bold text-lg text-[#1E293B]">
              Edit Real-Time Episode Aktif
            </h2>

            <div className="space-y-1.5">
              <label
                htmlFor="ep-title-input"
                className="block text-xs font-black uppercase text-[#1E293B]"
              >
                Judul Episode
              </label>
              <input
                id="ep-title-input"
                type="text"
                value={epTitle}
                onChange={(e) => setEpTitle(e.target.value)}
                className="comic-input"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="ep-summary-input"
                className="block text-xs font-black uppercase text-[#1E293B]"
              >
                Deskripsi Masalah
              </label>
              <textarea
                id="ep-summary-input"
                rows={3}
                value={epSummary}
                onChange={(e) => setEpSummary(e.target.value)}
                className="comic-input resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label
                  htmlFor="ep-building-select"
                  className="block text-xs font-black uppercase text-[#1E293B]"
                >
                  Lokasi Gedung Aktif di Peta
                </label>
                <select
                  id="ep-building-select"
                  value={epBuildingId}
                  onChange={(e) => setEpBuildingId(e.target.value)}
                  className="comic-input min-h-[44px]"
                >
                  {buildings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.emoji} {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="block text-xs font-black uppercase text-[#1E293B]">
                  Mode Voting Publik
                </span>
                <div className="comic-input min-h-[44px] flex items-center bg-[#FEF9C3] text-xs font-extrabold text-[#1E293B]">
                  🔒 Tanpa Batas Suara • Jumlah Suara Dirahasiakan
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ep-tiktok-input"
                  className="block text-xs font-black uppercase text-[#1E293B]"
                >
                  Link Video TikTok
                </label>
                <input
                  id="ep-tiktok-input"
                  type="url"
                  value={epTiktokUrl}
                  onChange={(e) => setEpTiktokUrl(e.target.value)}
                  className="comic-input min-h-[44px]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="ep-youtube-input"
                  className="block text-xs font-black uppercase text-[#1E293B]"
                >
                  Link Video YouTube
                </label>
                <input
                  id="ep-youtube-input"
                  type="url"
                  value={epYoutubeUrl}
                  onChange={(e) => setEpYoutubeUrl(e.target.value)}
                  className="comic-input min-h-[44px]"
                />
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <span className="block text-xs font-black uppercase text-[#1E293B]">
                Teks 3 Opsi Voting
              </span>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-xs bg-[#F97316] text-white px-2.5 py-2 rounded-xl border-2 border-[#1E293B] shrink-0">
                    OPSI A
                  </span>
                  <input
                    type="text"
                    aria-label="Teks Opsi A"
                    value={optAText}
                    onChange={(e) => setOptAText(e.target.value)}
                    className="comic-input"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-xs bg-[#34D399] text-[#1E293B] px-2.5 py-2 rounded-xl border-2 border-[#1E293B] shrink-0">
                    OPSI B
                  </span>
                  <input
                    type="text"
                    aria-label="Teks Opsi B"
                    value={optBText}
                    onChange={(e) => setOptBText(e.target.value)}
                    className="comic-input"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-xs bg-[#A855F7] text-white px-2.5 py-2 rounded-xl border-2 border-[#1E293B] shrink-0">
                    OPSI C
                  </span>
                  <input
                    type="text"
                    aria-label="Teks Opsi C"
                    value={optCText}
                    onChange={(e) => setOptCText(e.target.value)}
                    className="comic-input"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full comic-btn bg-[#34D399] hover:bg-emerald-400 text-[#1E293B] py-3 text-sm font-black"
            >
              <Save className="w-4 h-4" strokeWidth={2.7} />
              <span>Simpan Perubahan Episode Secara Real-Time</span>
            </button>
          </form>
        </div>
      )}

      {/* === TAB 3: MODERASI MADING (PIN UNTUK VIDEO & HAPUS) === */}
      {adminTab === 'mading' && (
        <section className="comic-card p-4 sm:p-5 bg-white space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-lg text-[#1E293B]">
                Moderasi Mading Kampus ({madingList.length} Catatan)
              </h2>
              <p className="text-xs font-semibold text-slate-600">
                Catatan yang diberi <strong>Pin untuk Video</strong> otomatis mendapat stiker <code>MASUK VIDEO!</code> &amp; tampil di Tombol <code>3</code> Layar Rekam!
              </p>
            </div>
            <span className="font-mono text-xs font-bold bg-[#1E293B] text-[#FACC15] px-3 py-1 rounded-full">
              {pinnedNotesCount} Dipin untuk Video
            </span>
          </div>

          <div className="space-y-2.5">
            {madingList.length === 0 ? (
              <div className="p-6 text-center rounded-2xl border-2 border-[#1E293B] bg-[#FFFDF5]">
                <p className="font-display font-bold text-sm text-[#1E293B]">
                  Belum ada catatan Mading dari pengunjung saat ini.
                </p>
                <p className="text-xs font-semibold text-slate-500 mt-1">
                  Catatan yang ditempel pengunjung akan muncul di sini untuk kamu Pin ke Video atau Hapus.
                </p>
              </div>
            ) : (
              madingList.map((note) => {
              const fac =
                FACULTIES.find((f) => f.id === note.facultyId) || FACULTIES[0];
              return (
                <div
                  key={note.id}
                  className={`p-3.5 rounded-2xl border-2 border-[#1E293B] flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    note.isPinned ? 'bg-[#FEF9C3]' : 'bg-[#FFFDF5]'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div className="w-10 h-10 rounded-full border-2 border-[#1E293B] overflow-hidden shrink-0">
                      <AvatarIllustration
                        avatarId={note.avatarId}
                        bgColor={note.avatarBg}
                        rounded="40"
                      />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-display font-bold text-sm text-[#1E293B]">
                          {note.username}
                        </span>
                        <span
                          style={{
                            backgroundColor: fac.color,
                            color: fac.badgeText,
                          }}
                          className="text-[10px] font-black px-2 py-0.5 rounded-full border border-[#1E293B]"
                        >
                          {fac.shortName}
                        </span>
                        <span className="text-[10.5px] font-bold text-slate-500">
                          • {note.likes} setuju • {note.createdAt}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-[#1E293B] leading-relaxed break-words">
                        {note.content}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => togglePinMading(note.id)}
                      className={`comic-btn px-3 py-2 text-xs font-black ${
                        note.isPinned
                          ? 'bg-[#FACC15] text-[#1E293B]'
                          : 'bg-white text-[#1E293B]'
                      }`}
                    >
                      {note.isPinned ? (
                        <>
                          <Check className="w-3.5 h-3.5" strokeWidth={3} />
                          <span>Dipin di Video</span>
                        </>
                      ) : (
                        <>
                          <Pin className="w-3.5 h-3.5" strokeWidth={2.6} />
                          <span>Pin untuk Video</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteMadingNote(note.id)}
                      className="comic-btn bg-[#FFF1F2] hover:bg-rose-200 text-[#BE123C] px-3 py-2 text-xs font-black"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={2.6} />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              );
            })
            )}
          </div>
        </section>
      )}

      {/* Supabase Status Callout */}
      <div className="p-3.5 rounded-2xl bg-white border-2 border-[#1E293B] text-xs font-semibold text-slate-600 flex flex-wrap items-center justify-between gap-2">
        <span>
          Status Database:{' '}
          <strong className="text-[#1E293B]">{getStorageModeLabel()}</strong>
        </span>
        <span>
          {isSupabaseConfigured
            ? 'Terhubung ke VITE_SUPABASE_URL'
            : 'Isi .env sesuai SUPABASE_SETUP.md saat siap deploy produksi'}
        </span>
      </div>
    </div>
  );
}
