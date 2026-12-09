import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Flame,
  Trophy,
  CheckCircle2,
  Clock,
  Send,
  Sparkles,
  Lock,
  MapPin,
  BookOpen,
  ThumbsUp,
  ArrowRight,
  Rocket,
  AlertTriangle,
  RotateCcw,
  FastForward,
  ShieldCheck,
} from 'lucide-react';
import {
  useCampusStore,
  BOOST_COOLDOWN_MS,
  BOOST_PROGRESS_POINTS,
  MAIN_VOTE_PROGRESS_POINTS,
} from '../../store/useCampusStore';
import ConfettiBurst from './ConfettiBurst';

export default function ActiveMissionPage() {
  const episodes = useCampusStore((s) => s.episodes);
  const activeEpisodeId = useCampusStore((s) => s.activeEpisodeId);
  const buildings = useCampusStore((s) => s.buildings);
  const userVotes = useCampusStore((s) => s.userVotes);
  const lastBoostAt = useCampusStore((s) => s.lastBoostAt);
  const celebrationBurst = useCampusStore((s) => s.celebrationBurst);
  const castVote = useCampusStore((s) => s.castVote);
  const boostMissionProgress = useCampusStore((s) => s.boostMissionProgress);
  const simulateMissionComplete = useCampusStore(
    (s) => s.simulateMissionComplete
  );
  const addMadingPost = useCampusStore((s) => s.addMadingPost);
  const madingPosts = useCampusStore((s) => s.madingPosts);
  const studentProfile = useCampusStore((s) => s.studentProfile);
  const isCinematicMode = useCampusStore((s) => s.isCinematicMode);
  const setActiveTab = useCampusStore((s) => s.setActiveTab);
  const selectBuilding = useCampusStore((s) => s.selectBuilding);

  const [wildIdea, setWildIdea] = useState('');
  const [cooldownMsLeft, setCooldownMsLeft] = useState(0);

  const activeEpisode =
    episodes.find((ep) => ep.id === activeEpisodeId) || episodes[0];

  // Live 10-second Cooldown ticker (smooth 100ms updates for progress fill)
  useEffect(() => {
    const tick = () => {
      const remaining = BOOST_COOLDOWN_MS - (Date.now() - (lastBoostAt || 0));
      setCooldownMsLeft(remaining > 0 ? remaining : 0);
    };
    tick();
    const timer = setInterval(tick, 100);
    return () => clearInterval(timer);
  }, [lastBoostAt]);

  const cooldownSeconds = Math.ceil(cooldownMsLeft / 1000);
  const cooldownReadyPct =
    cooldownMsLeft > 0
      ? Math.round(
          ((BOOST_COOLDOWN_MS - cooldownMsLeft) / BOOST_COOLDOWN_MS) * 100
        )
      : 100;

  const progressCurrent = activeEpisode.progressCurrent || 0;
  const progressTarget = activeEpisode.progressTarget || 5000;
  const progressPct = Math.min(
    100,
    Math.round((progressCurrent / progressTarget) * 100)
  );
  const isMissionCompleted = progressCurrent >= progressTarget;

  const userChoiceId = userVotes[activeEpisode.id];
  const hasUsedMainVote = Boolean(userChoiceId);
  const userChosenOption = activeEpisode.options.find(
    (o) => o.id === userChoiceId
  );

  const totalVotes = activeEpisode.options.reduce(
    (sum, opt) => sum + opt.votes,
    0
  );
  const sortedByVotes = [...activeEpisode.options].sort(
    (a, b) => b.votes - a.votes
  );
  const winningOption = sortedByVotes[0];
  const leadingVotes = winningOption?.votes || 0;
  const winningPct =
    totalVotes > 0 ? Math.round((winningOption.votes / totalVotes) * 100) : 0;

  const impactedBuildings = buildings.filter((b) =>
    activeEpisode.locationIds?.includes(b.id)
  );

  const recentWildIdeas = madingPosts
    .filter((p) => p.category === 'Usul Solusi')
    .slice(0, 3);

  const handleWildIdeaSubmit = (e) => {
    e.preventDefault();
    if (!wildIdea.trim()) return;
    const textToPost = wildIdea;
    if (!studentProfile) {
      useCampusStore
        .getState()
        .openOnboarding(
          'Daftar kilat (< 10 detik) biar usul solusi liarmu tampil pakai NIM resmi!',
          () => {
            useCampusStore.getState().addMadingPost({
              content: textToPost,
              category: 'Usul Solusi',
            });
            setWildIdea('');
          }
        );
      return;
    }
    const ok = addMadingPost({
      content: textToPost,
      category: 'Usul Solusi',
    });
    if (ok) {
      setWildIdea('');
    }
  };

  return (
    <div className="space-y-6">
      {/* === 5. BANNER KEMENANGAN STATE "MISI SELESAI" (Saat Progress 100%) === */}
      <AnimatePresence>
        {isMissionCompleted && winningOption && (
          <motion.section
            key="victory-banner"
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, height: 0, paddingTop: 0, paddingBottom: 0, marginBottom: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="comic-card relative overflow-hidden bg-gradient-to-br from-emerald-400 via-emerald-300 to-yellow-200 p-5 sm:p-6"
          >
            <ConfettiBurst burstId={celebrationBurst.id || 1} mode="victory" />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 bg-slate-900 text-yellow-300 text-xs font-black uppercase px-3 py-1 rounded-full">
                  <Trophy className="w-4 h-4 text-yellow-300" />
                  TARGET {new Intl.NumberFormat('id-ID').format(progressTarget)} BANTUAN TERCAPAI (100%)
                </span>
                <h2 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 leading-tight">
                  MISI BERHASIL! Opsi Terpilih: Opsi {winningOption.code} — &ldquo;{winningOption.title}&rdquo;
                </h2>
                <p className="text-sm sm:text-base font-extrabold text-slate-800">
                  🎬 Nantikan kelanjutannya di Video Episode {activeEpisode.number + 1}! ({winningPct}% suara warga memilih jalur ini)
                </p>
              </div>

              {!isCinematicMode && (
                <button
                  type="button"
                  onClick={() => simulateMissionComplete(activeEpisode.id, false)}
                  className="comic-btn bg-white hover:bg-slate-100 text-slate-900 px-4 py-2.5 text-xs sm:text-sm shrink-0"
                >
                  <RotateCcw className="w-4 h-4" strokeWidth={2.6} />
                  <span>Ulangi Simulasi</span>
                </button>
              )}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* === 1. KARTU CERITA MASALAH (EPISODE AKTIF) === */}
      <section className="comic-card bg-white overflow-hidden">
        <div
          className={`${
            isMissionCompleted ? 'bg-emerald-600' : 'bg-red-500'
          } text-white px-4 sm:px-6 py-3 border-b-2 border-slate-900 flex flex-wrap items-center justify-between gap-2`}
        >
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-yellow-300 shrink-0" strokeWidth={2.5} />
            <span className="font-black text-xs sm:text-sm uppercase tracking-wide">
              KARTU CERITA MASALAH • EPISODE {activeEpisode.number}
            </span>
          </div>

          {/* Dynamic Resolution Status Badge */}
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-black uppercase px-3 py-1 rounded-full border-2 border-slate-900 shadow-[2px_2px_0px_0px_#0F172A] ${
              isMissionCompleted
                ? 'bg-yellow-300 text-slate-900'
                : 'bg-slate-900 text-yellow-300'
            }`}
          >
            {isMissionCompleted ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" strokeWidth={2.8} />
                MISI BERHASIL
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-red-400 animate-pulse" strokeWidth={2.6} />
                BELUM TERSELESAIKAN
              </>
            )}
          </span>
        </div>

        <div className="p-4 sm:p-6 space-y-4">
          <div className="space-y-2.5">
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 leading-tight">
              {activeEpisode.title}
            </h1>
            <blockquote className="p-3.5 rounded-xl bg-yellow-100 border-2 border-slate-900 text-xs sm:text-sm font-extrabold text-slate-900 italic">
              🎬 Cuplikan Cerita Animasi: {activeEpisode.videoHook}
            </blockquote>
            <p className="text-sm text-slate-700 font-medium leading-relaxed">
              {activeEpisode.storySummary}
            </p>
          </div>

          {impactedBuildings.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-extrabold text-slate-500">
                Lokasi Krisis di Peta:
              </span>
              {impactedBuildings.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setActiveTab('peta');
                    selectBuilding(b.id);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-extrabold bg-red-50 hover:bg-red-100 text-red-700 border-[1.5px] border-slate-900 rounded-full px-2.5 py-1 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  {b.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* === 2 & 4. PROGRESS BAR KOLABORASI GLOBAL + TOMBOL DORONG (COOLDOWN 10 DETIK) === */}
      <section className="comic-card bg-white p-4 sm:p-6 relative overflow-hidden space-y-4">
        <ConfettiBurst
          burstId={celebrationBurst.id}
          mode={celebrationBurst.mode}
        />

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-campus-blue">
              <Rocket className="w-4 h-4" strokeWidth={2.6} />
              Progress Kolaborasi Global Warga
            </span>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 mt-0.5">
              Kumpulkan Bantuan Bersama!
            </h2>
          </div>

          {/* Jumping Number Counter */}
          <div className="flex items-center gap-2">
            <AnimatePresence mode="popLayout">
              {celebrationBurst.id > 0 && celebrationBurst.delta > 0 && (
                <motion.span
                  key={celebrationBurst.id}
                  initial={{ opacity: 0, y: 12, scale: 0.8 }}
                  animate={{ opacity: 1, y: -4, scale: 1 }}
                  exit={{ opacity: 0, y: -16 }}
                  className="text-xs font-black bg-emerald-300 text-slate-900 border border-slate-900 rounded-full px-2 py-0.5"
                >
                  +{celebrationBurst.delta}!
                </motion.span>
              )}
            </AnimatePresence>

            <motion.div
              key={progressCurrent}
              initial={{ scale: 1.26, y: -6 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 450, damping: 16 }}
              className="bg-slate-900 text-yellow-300 border-2 border-slate-900 rounded-xl px-3.5 py-1.5 font-mono font-black text-sm sm:text-base shadow-[2px_2px_0px_0px_#1D4ED8]"
            >
              {new Intl.NumberFormat('id-ID').format(progressCurrent)} /{' '}
              {new Intl.NumberFormat('id-ID').format(progressTarget)}{' '}
              <span className="text-xs text-white font-sans font-extrabold">
                Bantuan Terkumpul
              </span>
            </motion.div>
          </div>
        </div>

        {/* Big Animated Global Progress Bar */}
        <div className="space-y-1.5">
          <div className="w-full h-7 bg-slate-100 rounded-2xl border-[2.5px] border-slate-900 overflow-hidden p-1 shadow-inner relative">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(progressPct, 4)}%` }}
              transition={{ type: 'spring', stiffness: 160, damping: 22 }}
              className={`h-full rounded-xl transition-colors ${
                isMissionCompleted
                  ? 'bg-emerald-500'
                  : 'bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500'
              }`}
            />
            <span className="absolute inset-0 flex items-center justify-center font-mono text-xs font-black text-slate-900 drop-shadow-[0_1px_0_rgba(255,255,255,0.8)]">
              {progressPct}% Menuju Misi Selesai
            </span>
          </div>
        </div>

        {/* Anti-Spam Quota & 10-Second Cooldown Boost Action Bar */}
        <div className="pt-1 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          {/* Anti-Spam Quota Indicator */}
          <div className="md:col-span-5 p-3 rounded-2xl bg-slate-50 border-2 border-slate-900 flex items-center gap-2.5">
            <ShieldCheck
              className={`w-5 h-5 shrink-0 ${
                hasUsedMainVote ? 'text-emerald-600' : 'text-campus-blue'
              }`}
              strokeWidth={2.6}
            />
            <div className="text-xs leading-snug">
              <p className="font-black text-slate-900">
                {hasUsedMainVote
                  ? `1/1 Suara Utama Terpakai (Opsi ${userChosenOption?.code})`
                  : 'Kuota Tersedia: 1 Suara Utama'}
              </p>
              <p className="font-semibold text-slate-500">
                Anti-spam aktif • Dorong semangat tiap 10 detik!
              </p>
            </div>
          </div>

          {/* Boost Button with 10-Second Cooldown */}
          <div className={isCinematicMode ? 'md:col-span-7' : 'md:col-span-4'}>
            <button
              type="button"
              disabled={cooldownMsLeft > 0 || isMissionCompleted}
              onClick={() => boostMissionProgress(activeEpisode.id)}
              className="relative w-full overflow-hidden comic-btn bg-yellow-300 hover:bg-yellow-400 text-slate-900 py-3 px-4 text-xs sm:text-sm"
            >
              {cooldownMsLeft > 0 && (
                <span
                  style={{ width: `${cooldownReadyPct}%` }}
                  className="absolute inset-y-0 left-0 bg-yellow-200/80 transition-all duration-100 pointer-events-none"
                />
              )}
              <span className="relative z-10 flex items-center justify-center gap-2">
                {isMissionCompleted ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" strokeWidth={2.6} />
                    <span>Target 100% Tercapai!</span>
                  </>
                ) : cooldownMsLeft > 0 ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin" strokeWidth={2.5} />
                    <span>Cooldown Semangat ({cooldownSeconds}d)</span>
                  </>
                ) : (
                  <>
                    <Flame className="w-4 h-4 text-red-600" strokeWidth={2.6} />
                    <span>Bantu Dorong / Semangat (+{BOOST_PROGRESS_POINTS})</span>
                  </>
                )}
              </span>
            </button>
          </div>

          {/* Simulation Toggle Button (Hidden during Cinematic Recording!) */}
          {!isCinematicMode && (
            <div className="md:col-span-3">
              {isMissionCompleted ? (
                <button
                  type="button"
                  onClick={() => simulateMissionComplete(activeEpisode.id, false)}
                  className="w-full comic-btn bg-white hover:bg-slate-100 text-slate-900 py-3 px-3 text-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={2.5} />
                  <span>Reset ke Aktif</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => simulateMissionComplete(activeEpisode.id, true)}
                  title="Uji tampilan banner saat progress kolaborasi mencapai 100%"
                  className="w-full comic-btn bg-emerald-200 hover:bg-emerald-300 text-slate-900 py-3 px-3 text-xs"
                >
                  <FastForward className="w-3.5 h-3.5" strokeWidth={2.5} />
                  <span>Simulasi 100%</span>
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* === 3. MEKANISME PILIHAN SOLUSI (BRANCHING EPISODE 2) === */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900">
              Pilih Solusi Penentu Episode {activeEpisode.number + 1}!
            </h2>
            <p className="text-xs sm:text-sm font-medium text-slate-600">
              Tiap warga punya <strong>1 Suara Utama</strong> (+{MAIN_VOTE_PROGRESS_POINTS} Bantuan). Opsi tertinggi menentukan alur animasi Episode {activeEpisode.number + 1}!
            </p>
          </div>

          <div className="comic-badge bg-yellow-300 text-slate-900">
            <ThumbsUp className="w-3.5 h-3.5" />
            {new Intl.NumberFormat('id-ID').format(totalVotes)} Total Suara
          </div>
        </div>

        {/* Real-Time Multi-Color Vote Comparison Bar */}
        <div className="comic-card-sm bg-white p-3.5 sm:p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-black uppercase text-slate-600">
            <span>Bar Perbandingan Suara Real-Time</span>
            <span>Opsi A vs B vs C</span>
          </div>

          <div className="w-full h-7 rounded-xl border-2 border-slate-900 overflow-hidden flex bg-slate-100">
            {activeEpisode.options.map((opt) => {
              const pct =
                totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 33;
              return (
                <motion.div
                  key={opt.id}
                  initial={{ width: '33%' }}
                  animate={{ width: `${Math.max(pct, 8)}%` }}
                  transition={{ type: 'spring', stiffness: 180, damping: 25 }}
                  style={{ backgroundColor: opt.color }}
                  className="h-full flex items-center justify-center text-[11px] font-mono font-black text-white border-r last:border-r-0 border-slate-900"
                >
                  {opt.code} • {pct}%
                </motion.div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
            {activeEpisode.options.map((opt) => {
              const pct =
                totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
              return (
                <div key={opt.id} className="inline-flex items-center gap-1.5">
                  <span
                    className="w-3 h-3 rounded-sm border border-slate-900"
                    style={{ backgroundColor: opt.color }}
                  />
                  <span className="text-slate-800">
                    Opsi {opt.code}: {pct}% ({new Intl.NumberFormat('id-ID').format(opt.votes)})
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {activeEpisode.votingLocked && (
          <div className="p-3.5 rounded-xl bg-amber-100 border-2 border-slate-900 flex items-center gap-2.5 text-sm font-extrabold text-slate-900">
            <Lock className="w-5 h-5 text-amber-700 shrink-0" />
            Voting untuk episode ini sedang dikunci oleh kreator untuk persiapan produksi video!
          </div>
        )}

        {/* 3 Option Cards */}
        <div className="space-y-3.5">
          {activeEpisode.options.map((option) => {
            const percentage =
              totalVotes > 0 ? Math.round((option.votes / totalVotes) * 100) : 0;
            const isSelected = userChoiceId === option.id;
            const isLeading = option.votes === leadingVotes && totalVotes > 0;
            const lockedByOtherChoice = hasUsedMainVote && !isSelected;

            return (
              <motion.button
                key={option.id}
                type="button"
                whileTap={{ scale: lockedByOtherChoice ? 1 : 0.99 }}
                disabled={activeEpisode.votingLocked}
                onClick={() => castVote(activeEpisode.id, option.id)}
                className={`w-full text-left p-4 sm:p-5 rounded-2xl border-2 border-slate-900 transition-all relative overflow-hidden ${
                  isSelected
                    ? 'bg-blue-50 shadow-comic-blue ring-2 ring-campus-blue'
                    : lockedByOtherChoice
                    ? 'bg-white/85 opacity-85 shadow-comic-sm'
                    : 'bg-white hover:bg-slate-50 shadow-comic-sm'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {/* Option Letter Box */}
                  <div
                    style={{
                      backgroundColor: isSelected ? option.color : '#FACC15',
                      color: isSelected ? '#FFFFFF' : '#0F172A',
                    }}
                    className="w-11 h-11 rounded-xl border-2 border-slate-900 font-display font-bold text-xl flex items-center justify-center shrink-0 shadow-[2px_2px_0px_0px_#0F172A]"
                  >
                    {option.code}
                  </div>

                  {/* Option Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className="text-[11px] font-black uppercase px-2 py-0.5 rounded-md bg-slate-100 border border-slate-900 text-slate-800">
                        {option.tag}
                      </span>
                      {isLeading && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase px-2 py-0.5 rounded-md bg-amber-300 border border-slate-900 text-slate-900">
                          <Trophy className="w-3 h-3" />
                          {isMissionCompleted ? 'Opsi Pemenang!' : 'Unggul Sementara'}
                        </span>
                      )}
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase px-2 py-0.5 rounded-md bg-emerald-400 border border-slate-900 text-slate-900">
                          <CheckCircle2 className="w-3 h-3" />
                          Suara Utamamu
                        </span>
                      )}
                    </div>

                    <h3 className="font-display font-bold text-base sm:text-lg text-slate-900 leading-snug">
                      Opsi {option.code}: &ldquo;{option.title}&rdquo;
                    </h3>
                    <p className="text-xs sm:text-sm font-medium text-slate-600 mt-1 leading-relaxed">
                      {option.description}
                    </p>

                    {/* Individual Option Color Bar */}
                    <div className="mt-3.5 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-extrabold">
                        <span className="text-slate-700">
                          {new Intl.NumberFormat('id-ID').format(option.votes)} suara
                        </span>
                        <span
                          className="font-mono text-sm font-black"
                          style={{ color: option.color }}
                        >
                          {percentage}%
                        </span>
                      </div>
                      <div className="w-full h-3.5 bg-slate-100 rounded-full border-2 border-slate-900 overflow-hidden p-0.5">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.max(percentage, 3)}%` }}
                          transition={{ type: 'spring', stiffness: 180, damping: 24 }}
                          style={{ backgroundColor: option.color }}
                          className="h-full rounded-full"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* === KOLOM USUL SOLUSI LIAR === */}
      <section className="comic-card bg-yellow-50 p-4 sm:p-6 space-y-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-amber-800 mb-1">
            <Sparkles className="w-4 h-4" />
            Kolom Usul Solusi Liar
          </div>
          <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900">
            Punya Ide Plot Twist Lain Buat Episode {activeEpisode.number + 1}?
          </h2>
          <p className="text-xs sm:text-sm font-medium text-slate-600">
            Usulan paling kocak di Mading berpeluang masuk adegan cameo di video animasi berikutnya!
          </p>
        </div>

        <form onSubmit={handleWildIdeaSubmit} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={wildIdea}
              onChange={(e) => setWildIdea(e.target.value)}
              placeholder="Tulis ide solusi liarmu di sini..."
              className="comic-input flex-1"
              maxLength={220}
              required
            />
            <button
              type="submit"
              className="comic-btn bg-campus-blue hover:bg-blue-700 text-white px-5 py-2.5 text-sm shrink-0"
            >
              <Send className="w-4 h-4" strokeWidth={2.5} />
              <span>Kirim Usul</span>
            </button>
          </div>
        </form>

        {recentWildIdeas.length > 0 && (
          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase text-slate-500">
                Usul Liar Terbaru Warga
              </span>
              <button
                type="button"
                onClick={() => setActiveTab('mading')}
                className="inline-flex items-center gap-1 text-xs font-extrabold text-campus-blue hover:underline"
              >
                Lihat semua di Mading
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {recentWildIdeas.map((post) => (
                <div
                  key={post.id}
                  className="p-3 rounded-xl bg-white border-2 border-slate-900 shadow-[2px_2px_0px_0px_#0F172A] text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-1 font-extrabold text-slate-900">
                    <span className="truncate">
                      {post.avatarEmoji} {post.author}
                    </span>
                    <span className="text-[10px] text-slate-500 shrink-0">
                      {post.createdAt}
                    </span>
                  </div>
                  <p className="text-slate-700 font-medium leading-snug line-clamp-3">
                    {post.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* === ARSIP KRONOLOGI KAMPUS === */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-campus-blue" strokeWidth={2.5} />
          <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900">
            Arsip Kronologi Kampus
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {episodes
            .slice()
            .sort((a, b) => a.number - b.number)
            .map((ep) => {
              const isCurrent = ep.id === activeEpisode.id;
              const isDone =
                ep.status === 'completed' ||
                ep.progressCurrent >= ep.progressTarget;
              return (
                <div
                  key={ep.id}
                  className={`p-4 rounded-2xl border-2 border-slate-900 shadow-comic-sm ${
                    isCurrent
                      ? 'bg-blue-50'
                      : isDone
                      ? 'bg-emerald-50'
                      : 'bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-mono text-xs font-black px-2 py-0.5 rounded-md bg-slate-900 text-yellow-300">
                      EPISODE {ep.number}
                    </span>
                    <span
                      className={`text-[11px] font-black uppercase px-2 py-0.5 rounded-full border border-slate-900 ${
                        isDone
                          ? 'bg-emerald-400 text-slate-900'
                          : isCurrent
                          ? 'bg-red-500 text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {isDone
                        ? 'Misi Selesai'
                        : isCurrent
                        ? 'Sedang Berjalan'
                        : 'Akan Datang'}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-900 leading-snug">
                    {ep.title}
                  </h3>
                  {ep.winningOptionTitle ? (
                    <p className="text-xs font-bold text-emerald-800 mt-2 bg-white/80 p-2 rounded-lg border border-emerald-300">
                      🏆 Keputusan Warga: {ep.winningOptionTitle}
                    </p>
                  ) : (
                    <p className="text-xs font-medium text-slate-600 mt-1.5 line-clamp-2">
                      {ep.storySummary}
                    </p>
                  )}
                </div>
              );
            })}
        </div>
      </section>
    </div>
  );
}
