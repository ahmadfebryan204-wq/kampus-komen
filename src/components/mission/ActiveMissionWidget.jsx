import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Flame,
  Trophy,
  Vote,
  Rocket,
  Clock,
  IdCard,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  useCampusStore,
  BOOST_COOLDOWN_MS,
  BOOST_PROGRESS_POINTS,
} from '../../store/useCampusStore';
import ConfettiBurst from './ConfettiBurst';

export default function ActiveMissionWidget() {
  const episodes = useCampusStore((s) => s.episodes);
  const activeEpisodeId = useCampusStore((s) => s.activeEpisodeId);
  const lastBoostAt = useCampusStore((s) => s.lastBoostAt);
  const celebrationBurst = useCampusStore((s) => s.celebrationBurst);
  const studentProfile = useCampusStore((s) => s.studentProfile);
  const setActiveTab = useCampusStore((s) => s.setActiveTab);
  const boostMissionProgress = useCampusStore((s) => s.boostMissionProgress);
  const openOnboarding = useCampusStore((s) => s.openOnboarding);

  const [cooldownLeft, setCooldownLeft] = useState(0);

  const activeEpisode =
    episodes.find((ep) => ep.id === activeEpisodeId) || episodes[0];

  useEffect(() => {
    const updateCooldown = () => {
      const diff = BOOST_COOLDOWN_MS - (Date.now() - (lastBoostAt || 0));
      setCooldownLeft(diff > 0 ? Math.ceil(diff / 1000) : 0);
    };
    updateCooldown();
    const timer = setInterval(updateCooldown, 250);
    return () => clearInterval(timer);
  }, [lastBoostAt]);

  const progressCurrent = activeEpisode.progressCurrent || 0;
  const progressTarget = activeEpisode.progressTarget || 5000;
  const progressPct = Math.min(
    100,
    Math.round((progressCurrent / progressTarget) * 100)
  );
  const isCompleted = progressCurrent >= progressTarget;

  const totalVotes = activeEpisode.options.reduce((s, o) => s + o.votes, 0);
  const winningOption = [...activeEpisode.options].sort(
    (a, b) => b.votes - a.votes
  )[0];

  return (
    <section
      aria-label="Widget Misi Aktif"
      className={`comic-card relative overflow-hidden p-4 sm:p-5 ${
        isCompleted
          ? 'bg-gradient-to-br from-emerald-500 via-teal-600 to-slate-900 text-white'
          : 'bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900 text-white'
      }`}
    >
      <ConfettiBurst
        burstId={celebrationBurst.id}
        mode={celebrationBurst.mode}
      />

      <div className="relative z-10 space-y-3.5">
        {/* Top Row: Status Badge + Episode Title */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-black uppercase px-2.5 py-1 rounded-full border-2 border-slate-900 shadow-[2px_2px_0px_0px_#0F172A] ${
              isCompleted
                ? 'bg-emerald-300 text-slate-900'
                : 'bg-red-500 text-white'
            }`}
          >
            {isCompleted ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2.6} />
                MISI BERHASIL • 100%
              </>
            ) : (
              <>
                <AlertTriangle className="w-3.5 h-3.5 text-yellow-300" strokeWidth={2.6} />
                BELUM TERSELESAIKAN
              </>
            )}
          </span>

          <span className="font-mono text-[11px] font-bold text-yellow-200">
            Target Kolaborasi Warga TikTok
          </span>
        </div>

        {/* Title & Victory / Story Callout */}
        <div className="space-y-1">
          <h1 className="font-display font-bold text-lg sm:text-2xl leading-snug">
            {activeEpisode.title}
          </h1>
          {isCompleted ? (
            <p className="text-xs sm:text-sm font-extrabold text-yellow-300 bg-slate-900/50 border border-yellow-300/40 rounded-xl px-3 py-2">
              🏆 MISI BERHASIL! Opsi Terpilih: Opsi {winningOption?.code} (&ldquo;
              {winningOption?.title}&rdquo;) — Nantikan kelanjutannya di Video
              Episode {activeEpisode.number + 1}!
            </p>
          ) : (
            <p className="text-xs sm:text-sm text-blue-100 font-medium line-clamp-2">
              {activeEpisode.storySummary}
            </p>
          )}
        </div>

        {/* Global Collaboration Progress Bar */}
        <div className="bg-white/95 text-slate-900 rounded-2xl p-3 border-2 border-slate-900 shadow-[3px_3px_0px_0px_#0F172A] space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
            <span className="flex items-center gap-1.5 text-slate-800">
              <Flame className="w-4 h-4 text-red-500 shrink-0" strokeWidth={2.6} />
              Progress Kolaborasi Global
            </span>
            <motion.span
              key={progressCurrent}
              initial={{ scale: 1.25, y: -4 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
              className="font-mono text-xs sm:text-sm font-black text-campus-blue"
            >
              {new Intl.NumberFormat('id-ID').format(progressCurrent)} /{' '}
              {new Intl.NumberFormat('id-ID').format(progressTarget)} Bantuan
            </motion.span>
          </div>

          <div className="w-full h-4 bg-slate-200 rounded-full border-2 border-slate-900 overflow-hidden p-0.5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ type: 'spring', stiffness: 160, damping: 24 }}
              className={`h-full rounded-full ${
                isCompleted
                  ? 'bg-emerald-500'
                  : 'bg-gradient-to-r from-amber-400 via-orange-500 to-red-500'
              }`}
            />
          </div>

          {/* Mini 3-Option Color Split Bar */}
          <div className="pt-1 space-y-1">
            <div className="flex items-center justify-between text-[10px] font-extrabold text-slate-600">
              <span>Perbandingan Suara Opsi Episode {activeEpisode.number}:</span>
              <span>{progressPct}% Tercapai</span>
            </div>
            <div className="w-full h-2.5 rounded-full border border-slate-900 overflow-hidden flex bg-slate-100">
              {activeEpisode.options.map((opt) => {
                const pct =
                  totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 33;
                return (
                  <div
                    key={opt.id}
                    style={{ width: `${pct}%`, backgroundColor: opt.color }}
                    title={`Opsi ${opt.code}: ${pct}%`}
                    className="h-full transition-all duration-300"
                  />
                );
              })}
            </div>
            <div className="flex items-center justify-between text-[10px] font-black text-slate-700">
              {activeEpisode.options.map((opt) => {
                const pct =
                  totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                return (
                  <span key={opt.id} className="inline-flex items-center gap-1">
                    <span
                      className="w-2 h-2 rounded-full border border-slate-900"
                      style={{ backgroundColor: opt.color }}
                    />
                    Opsi {opt.code}: {pct}%
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Action Buttons Row */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('misi')}
            className="comic-btn bg-yellow-300 hover:bg-yellow-400 text-slate-900 px-4 py-2.5 text-xs sm:text-sm flex-1 sm:flex-none"
          >
            {isCompleted ? (
              <>
                <Trophy className="w-4 h-4" strokeWidth={2.5} />
                <span>Lihat Hasil Misi</span>
              </>
            ) : (
              <>
                <Vote className="w-4 h-4" strokeWidth={2.5} />
                <span>Pilih Solusi Misi</span>
              </>
            )}
          </button>

          {!isCompleted && (
            <button
              type="button"
              disabled={cooldownLeft > 0}
              onClick={() => boostMissionProgress(activeEpisode.id)}
              className="comic-btn bg-emerald-300 hover:bg-emerald-400 text-slate-900 px-3.5 py-2.5 text-xs sm:text-sm flex-1 sm:flex-none"
            >
              {cooldownLeft > 0 ? (
                <>
                  <Clock className="w-4 h-4" strokeWidth={2.5} />
                  <span>Cooldown {cooldownLeft}d</span>
                </>
              ) : (
                <>
                  <Rocket className="w-4 h-4" strokeWidth={2.5} />
                  <span>Bantu Dorong (+{BOOST_PROGRESS_POINTS})</span>
                </>
              )}
            </button>
          )}

          {!studentProfile && (
            <button
              type="button"
              onClick={() =>
                openOnboarding(
                  'Pilih kubu fakultas & karaktermu agar avatarmu muncul di Peta Kampus!'
                )
              }
              className="comic-btn bg-white hover:bg-slate-100 text-slate-900 px-3.5 py-2.5 text-xs sm:text-sm w-full sm:w-auto"
            >
              <IdCard className="w-4 h-4" strokeWidth={2.5} />
              <span>Ambil KTM</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
