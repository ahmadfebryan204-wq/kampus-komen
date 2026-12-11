import React, { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from 'framer-motion';
import {
  Flame,
  Wrench,
  KeyRound,
  ZapOff,
  CheckCircle2,
  Film,
  Users,
  Clock,
  Trophy,
  Sparkles,
  Crown,
  ExternalLink,
  Megaphone,
  StickyNote,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { useCampus } from '../context/CampusContext';
import FacultyLeaderboard from '../components/FacultyLeaderboard';
import PublishedResultsSection from '../components/PublishedResultsSection';

const OPTION_ICONS = {
  Wrench,
  KeyRound,
  ZapOff,
};

/**
 * Rolling Spring Number Counter (STEP 4 Blueprint)
 */
function SpringCounter({ value }) {
  const motionVal = useMotionValue(value);
  const springVal = useSpring(motionVal, { stiffness: 95, damping: 20 });
  const [display, setDisplay] = useState(() =>
    new Intl.NumberFormat('id-ID').format(value)
  );

  useEffect(() => {
    motionVal.set(value);
  }, [value, motionVal]);

  useEffect(() => {
    const unsubscribe = springVal.on('change', (latest) => {
      setDisplay(new Intl.NumberFormat('id-ID').format(Math.round(latest)));
    });
    return () => unsubscribe();
  }, [springVal]);

  return <span>{display}</span>;
}

export default function MissionPage() {
  const {
    activeEpisode,
    userVotes,
    countdownFormatted,
    boosterCooldown,
    castVote,
    sendBooster,
    setIsChronologyOpen,
    setActiveTab,
  } = useCampus();

  const [floatingPops, setFloatingPops] = useState([]);

  const myVote = userVotes[activeEpisode.id];
  const hasVoted = Boolean(
    myVote && (!myVote.cycleId || myVote.cycleId === activeEpisode.cycleId)
  );
  const isMilestoneReached =
    activeEpisode.totalVotes >= activeEpisode.targetVotes;
  const showResults = hasVoted || activeEpisode.isCompleted;

  const rawPct =
    Math.round((activeEpisode.totalVotes / activeEpisode.targetVotes) * 1000) /
    10;
  const barWidthPct = Math.min(100, rawPct);
  const formattedPct = new Intl.NumberFormat('id-ID', {
    maximumFractionDigits: 1,
  }).format(rawPct);

  const totalOptionVotes = activeEpisode.options.reduce(
    (sum, o) => sum + o.votes,
    0
  );
  const formattedTarget = new Intl.NumberFormat('id-ID').format(
    activeEpisode.targetVotes
  );

  const leadingOption = [...activeEpisode.options].sort(
    (a, b) => b.votes - a.votes
  )[0];

  const handleVoteClick = (optionId) => {
    castVote(optionId);
  };

  const handleBoosterClick = () => {
    const ok = sendBooster();
    if (ok) {
      const popId = Date.now() + Math.random();
      setFloatingPops((prev) => [...prev, popId]);
      setTimeout(() => {
        setFloatingPops((prev) => prev.filter((id) => id !== popId));
      }, 950);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* === 0. PUBLIKASI HASIL RESMI EPISODE SEBELUMNYA (OTOMATIS TAMPIL SAAT EPISODE 2 DIMULAI) === */}
      <PublishedResultsSection />

      {/* === 5. STATE SHOWCASE PEMENANG / MILESTONE > 5.000 SUARA === */}
      {activeEpisode.isCompleted && leadingOption ? (
        <motion.section
          initial={{ opacity: 0, scale: 0.95, y: -8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="comic-card p-4 sm:p-5 bg-gradient-to-br from-[#FACC15] via-[#FEF08A] to-[#34D399] text-[#1E293B] space-y-2.5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="comic-badge bg-[#1E293B] text-[#FACC15]">
              <Trophy className="w-3.5 h-3.5" strokeWidth={2.6} />
              PENGUMUMAN SOLUSI TERPILIH
            </span>
            <span className="comic-badge bg-white text-[#065F46]">
              {new Intl.NumberFormat('id-ID').format(activeEpisode.totalVotes)}{' '}
              SUARA TERKUMPUL!
            </span>
          </div>

          <h2 className="font-display font-bold text-xl sm:text-2xl leading-tight">
            SOLUSI UNGGULAN: Opsi {leadingOption.code} — {leadingOption.title}
          </h2>
          <p className="text-xs sm:text-sm font-extrabold text-[#1E293B]/90 leading-relaxed">
            Video Penyelesaian Episode {activeEpisode.number + 1} sedang diproduksi berdasarkan pilihan kalian — warga yang belum vote tetap bisa ikut mendukung!
          </p>
        </motion.section>
      ) : isMilestoneReached ? (
        <motion.section
          initial={{ opacity: 0, scale: 0.96, y: -6 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="comic-card p-4 bg-gradient-to-br from-[#ECFDF5] via-[#FEF9C3] to-[#34D399]/40 text-[#1E293B] space-y-1.5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="comic-badge bg-[#1E293B] text-[#FACC15]">
              <Flame className="w-3.5 h-3.5 text-[#FB7185]" strokeWidth={2.6} />
              TARGET {formattedTarget}+ SUARA TEMBUS!
            </span>
            <span className="comic-badge bg-white text-[#065F46]">
              VOTING TETAP DIBUKA
            </span>
          </div>
          <p className="text-xs sm:text-sm font-extrabold text-[#1E293B] leading-relaxed">
            Antusiasme kampus luar biasa! Suara terus dihitung melewati {formattedTarget} sampai Video Episode {activeEpisode.number + 1} resmi tayang!
          </p>
        </motion.section>
      ) : null}

      {/* === 1. HEADER KRISIS EPISODE + COUNTDOWN + LINK TIKTOK & YOUTUBE === */}
      <section className="comic-card p-4 sm:p-5 bg-gradient-to-br from-[#FFF1F2] via-[#FFFDF5] to-[#FEF9C3] space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`comic-badge ${
                activeEpisode.isCompleted
                  ? 'bg-[#34D399] text-[#1E293B]'
                  : 'bg-[#FB7185] text-white'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#FACC15] animate-ping" />
              {activeEpisode.isCompleted
                ? 'STATUS: PRODUKSI VIDEO BARU'
                : 'STATUS: VOTING & KRISIS AKTIF'}
            </span>

            <span className="comic-badge bg-white text-[#1E293B]">
              <Clock className="w-3.5 h-3.5 text-[#2563EB]" strokeWidth={2.6} />
              <span>Sisa waktu episode: {countdownFormatted}</span>
            </span>
          </div>
        </div>

        <h1 className="font-display font-bold text-xl sm:text-3xl text-[#1E293B] leading-tight">
          {activeEpisode.title}
        </h1>

        <p className="text-xs sm:text-sm font-semibold text-slate-700 leading-relaxed">
          {activeEpisode.summary}
        </p>

        {/* Action Pills: TikTok Video Link + YouTube Video Link + 3-Slide Chronology */}
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={activeEpisode.tiktokUrl || 'https://www.tiktok.com/@kampuskomen'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-[#1E293B] hover:bg-slate-800 text-white border-2 border-[#1E293B] rounded-xl px-3.5 py-2 text-xs font-black shadow-[2.5px_2.5px_0px_#FB7185] min-h-[44px] transition-transform active:translate-y-0.5"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#FACC15]" strokeWidth={2.6} />
            <span>Tonton di TikTok</span>
          </a>

          <a
            href={activeEpisode.youtubeUrl || 'https://www.youtube.com/@kampuskomen'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-[#E11D48] hover:bg-[#BE123C] text-white border-2 border-[#1E293B] rounded-xl px-3.5 py-2 text-xs font-black shadow-[2.5px_2.5px_0px_#1E293B] min-h-[44px] transition-transform active:translate-y-0.5"
          >
            <ExternalLink className="w-3.5 h-3.5 text-[#FEF08A]" strokeWidth={2.6} />
            <span>Tonton di YouTube</span>
          </a>

          <button
            type="button"
            onClick={() => setIsChronologyOpen(true)}
            className="inline-flex items-center gap-1.5 bg-[#38BDF8] hover:bg-sky-400 text-[#1E293B] border-2 border-[#1E293B] rounded-xl px-3.5 py-2 text-xs font-black shadow-[2.5px_2.5px_0px_#1E293B] min-h-[44px] transition-transform active:translate-y-0.5"
          >
            <Film className="w-3.5 h-3.5" strokeWidth={2.6} />
            <span>Kronologi 3-Slide</span>
          </button>
        </div>

        {/* === 2. PROGRESS BAR KOLABORASI GLOBAL (UNCAPPED > 5.000 SUARA) === */}
        <div className="p-3.5 sm:p-4 rounded-2xl bg-white border-[2.5px] border-[#1E293B] shadow-[3px_3px_0px_#1E293B] space-y-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 text-xs sm:text-sm font-black text-[#1E293B]">
              <Users className="w-4 h-4 text-[#2563EB]" strokeWidth={2.6} />
              <span>Progress Kolaborasi Global (Real-Time)</span>
            </div>
            <div className="font-display font-bold text-sm sm:text-base text-[#1E293B] flex items-center gap-1.5">
              <span>
                <SpringCounter value={activeEpisode.totalVotes} /> /{' '}
                {formattedTarget} Suara Terkumpul
              </span>
              <span
                className={`border-[1.5px] border-[#1E293B] rounded-full px-2 py-0.5 text-xs font-black ${
                  isMilestoneReached ? 'bg-[#34D399]' : 'bg-[#FEF08A]'
                }`}
              >
                {formattedPct}%
              </span>
            </div>
          </div>

          <div className="h-6 w-full rounded-full bg-slate-100 border-2 border-[#1E293B] overflow-hidden p-0.5">
            <motion.div
              initial={false}
              animate={{ width: `${barWidthPct}%` }}
              transition={{ type: 'spring', stiffness: 110, damping: 18 }}
              className="h-full rounded-full bg-campus-progress border-r-2 border-[#1E293B]"
            />
          </div>

          <p className="text-[11px] font-bold text-slate-600">
            {isMilestoneReached
              ? `Target ${formattedTarget} suara sudah terlampaui! Suara tetap dihitung live tanpa batas sampai Episode ${
                  activeEpisode.number + 1
                } dirilis.`
              : `Menuju target ${formattedTarget} suara (${new Intl.NumberFormat(
                  'id-ID'
                ).format(
                  Math.max(0, activeEpisode.targetVotes - activeEpisode.totalVotes)
                )} lagi) untuk memicu rilis Video Episode ${
                  activeEpisode.number + 1
                }!`}
          </p>
        </div>
      </section>

      {/* === 3. 3 KARTU OPSI VOTING (PENENTU ALUR VIDEO EPISODE 2) === */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-lg sm:text-2xl text-[#1E293B] leading-tight">
              Pilih Solusi Penentu Video Episode {activeEpisode.number + 1}
            </h2>
            <p className="text-xs font-bold text-slate-600 mt-0.5">
              {hasVoted
                ? '1 user = 1 suara utama terkunci. Lihat perolehan suara real-time di bawah!'
                : 'Setiap warga punya 1 suara utama. Tentukan langkah Raka sebelum Pak Hendra masuk!'}
            </p>
          </div>

          {hasVoted && (
            <span className="inline-flex items-center gap-1 bg-[#ECFDF5] text-[#065F46] border-2 border-[#1E293B] rounded-full px-2.5 py-1 text-[11px] font-black">
              <Lock className="w-3 h-3" strokeWidth={2.8} />
              Suara Utama Terkunci
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3">
          {activeEpisode.options.map((opt) => {
            const Icon = OPTION_ICONS[opt.iconName] || Wrench;
            const pct =
              totalOptionVotes > 0
                ? Math.round((opt.votes / totalOptionVotes) * 100)
                : 0;
            const isChosen = myVote?.optionId === opt.id;
            const isLeading = showResults && leadingOption?.id === opt.id;

            return (
              <motion.article
                key={opt.id}
                layout
                whileHover={hasVoted ? undefined : { y: -2 }}
                className={`comic-card p-4 transition-colors relative ${
                  isChosen
                    ? 'bg-[#FEF9C3] ring-2 ring-[#1E293B]'
                    : 'bg-white'
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Option Icon Tile */}
                  <div
                    style={{ backgroundColor: opt.color }}
                    className="w-12 h-12 rounded-2xl border-[2.5px] border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B] flex items-center justify-center text-white shrink-0"
                  >
                    <Icon className="w-6 h-6" strokeWidth={2.5} />
                  </div>

                  <div className="min-w-0 flex-1 space-y-2.5">
                    {/* Badges + Real-time Percentage */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-block font-display font-bold text-[11px] uppercase bg-[#1E293B] text-[#FACC15] px-2 py-0.5 rounded-md">
                            OPSI {opt.code}
                          </span>
                          {isChosen && (
                            <span className="inline-flex items-center gap-1 bg-[#34D399] text-[#1E293B] text-[10px] font-black uppercase px-2 py-0.5 rounded-full border-[1.5px] border-[#1E293B]">
                              <CheckCircle2 className="w-3 h-3" strokeWidth={2.8} />
                              PILIHANMU
                            </span>
                          )}
                          {isLeading && (
                            <span className="inline-flex items-center gap-1 bg-[#FACC15] text-[#1E293B] text-[10px] font-black uppercase px-2 py-0.5 rounded-full border-[1.5px] border-[#1E293B]">
                              <Crown className="w-3 h-3 fill-[#1E293B]" />
                              PERINGKAT #1
                            </span>
                          )}
                        </div>
                        <h3 className="font-display font-bold text-base sm:text-lg text-[#1E293B] leading-snug">
                          {opt.title}
                        </h3>
                      </div>

                      {showResults && (
                        <div className="text-right shrink-0">
                          <span className="font-display font-bold text-xl sm:text-2xl text-[#1E293B] leading-none block">
                            {pct}%
                          </span>
                          <span className="text-[10.5px] font-extrabold text-slate-500">
                            {new Intl.NumberFormat('id-ID').format(opt.votes)}{' '}
                            suara
                          </span>
                        </div>
                      )}
                    </div>

                    <p className="text-xs sm:text-sm font-semibold text-slate-600 leading-relaxed">
                      {opt.description}
                    </p>

                    {/* Real-Time Comparison Bar (Revealed after voting or 100%) */}
                    {showResults && (
                      <div className="space-y-1 pt-0.5">
                        <div className="h-3.5 w-full rounded-full bg-slate-100 border-2 border-[#1E293B] overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{
                              type: 'spring',
                              stiffness: 150,
                              damping: 22,
                            }}
                            style={{ backgroundColor: opt.color }}
                            className="h-full rounded-full"
                          />
                        </div>
                      </div>
                    )}

                    {/* Action Button */}
                    {!hasVoted ? (
                      <button
                        type="button"
                        onClick={() => handleVoteClick(opt.id)}
                        className="w-full comic-btn bg-[#FACC15] hover:bg-yellow-400 text-[#1E293B] py-3 text-xs sm:text-sm font-black uppercase tracking-wide"
                      >
                        <Flame className="w-4 h-4 text-[#E11D48]" strokeWidth={2.7} />
                        <span>PILIH SOLUSI INI</span>
                      </button>
                    ) : isChosen ? (
                      <div className="w-full rounded-xl bg-[#34D399]/30 border-2 border-[#1E293B] px-3.5 py-1 flex items-center justify-between gap-2 text-xs font-black text-[#1E293B] min-h-[44px]">
                        <span className="inline-flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-[#059669]" strokeWidth={2.8} />
                          Suaramu resmi mendukung Opsi {opt.code}!
                        </span>
                        <button
                          type="button"
                          onClick={() => setActiveTab('ktm')}
                          className="min-h-[44px] px-2 inline-flex items-center text-[#2563EB] hover:underline shrink-0"
                        >
                          Cek KTM →
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* === 4. MEKANIK INTERAKSI LANJUTAN (BOOSTER +1 DUKUNGAN + CTA MADING) === */}
      {hasVoted && (
        <section className="comic-card p-4 sm:p-5 bg-gradient-to-br from-[#E0F2FE] via-[#FFFDF5] to-[#ECFDF5] space-y-3.5">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FB7185] border-2 border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B] flex items-center justify-center text-white shrink-0">
              <Megaphone className="w-5 h-5" strokeWidth={2.6} />
            </div>
            <div>
              <h3 className="font-display font-bold text-base sm:text-lg text-[#1E293B] leading-tight">
                Bantu Dorong Target 100% &amp; Tambah Poin Fakultasmu!
              </h3>
              <p className="text-xs font-semibold text-slate-600 mt-0.5">
                Suara utamamu sudah terkunci, tapi kamu tetap bisa kirim booster semangat tiap 8 detik!
              </p>
            </div>
          </div>

          {/* Booster Button with Floating "+1" Particles & 8s Cooldown */}
          <div className="relative">
            {/* Floating "+1" Pop Effects */}
            <div className="pointer-events-none absolute inset-x-0 -top-2 flex justify-center z-20">
              <AnimatePresence>
                {floatingPops.map((popId) => (
                  <motion.span
                    key={popId}
                    initial={{ opacity: 1, y: 0, scale: 0.85 }}
                    animate={{ opacity: 0, y: -56, scale: 1.35 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.85, ease: 'easeOut' }}
                    className="absolute font-display font-black text-xl text-[#1E293B] bg-[#FACC15] border-2 border-[#1E293B] rounded-full px-3 py-0.5 shadow-[2px_2px_0px_#1E293B]"
                  >
                    +1 🔥
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={handleBoosterClick}
              disabled={boosterCooldown > 0}
              className={`relative overflow-hidden w-full comic-btn py-3.5 px-4 text-sm font-black ${
                boosterCooldown > 0
                  ? 'bg-slate-200 text-slate-600 cursor-not-allowed'
                  : 'bg-[#34D399] hover:bg-emerald-400 text-[#1E293B]'
              }`}
            >
              {boosterCooldown > 0 && (
                <span
                  style={{ width: `${(boosterCooldown / 8) * 100}%` }}
                  className="absolute inset-y-0 left-0 bg-[#FACC15]/40 transition-all duration-1000"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-2">
                <Sparkles className="w-4 h-4" strokeWidth={2.7} />
                {boosterCooldown > 0 ? (
                  <span>
                    Isi Tenaga Dulu... ({boosterCooldown} detik)
                  </span>
                ) : (
                  <span>
                    Kirim Semangat ke Raka! (+1 Dukungan)
                  </span>
                )}
              </span>
            </button>
          </div>

          {/* CTA ke Mading Kampus */}
          <div className="p-3 rounded-2xl bg-[#FEF9C3] border-2 border-[#1E293B] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-start gap-2">
              <StickyNote
                className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5"
                strokeWidth={2.6}
              />
              <p className="text-xs font-extrabold text-[#1E293B] leading-snug">
                Tulis alasanmu di Mading — komentar terlucu masuk Video Episode{' '}
                {activeEpisode.number + 1}!
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('mading')}
              className="comic-btn bg-white hover:bg-slate-50 text-[#1E293B] px-3.5 py-2 text-xs font-black shrink-0"
            >
              <span>Ke Mading</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.8} />
            </button>
          </div>
        </section>
      )}

      {/* === LEADERBOARD PERANG FAKULTAS (STEP 5: di bawah Voting Misi) === */}
      <FacultyLeaderboard />
    </div>
  );
}
