import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Trophy, Sparkles, CheckCircle2 } from 'lucide-react';
import { useCampusStore } from '../../store/useCampusStore';
import ConfettiBurst from '../mission/ConfettiBurst';

export default function CinematicWinnerModal() {
  const isWinnerModalOpen = useCampusStore((s) => s.isWinnerModalOpen);
  const stopCinematicRecording = useCampusStore(
    (s) => s.stopCinematicRecording
  );
  const episodes = useCampusStore((s) => s.episodes);
  const activeEpisodeId = useCampusStore((s) => s.activeEpisodeId);

  const activeEpisode =
    episodes.find((ep) => ep.id === activeEpisodeId) || episodes[0];

  const sortedOptions = [...(activeEpisode?.options || [])].sort(
    (a, b) => b.votes - a.votes
  );
  const winner = sortedOptions[0];
  const totalVotes = sortedOptions.reduce((sum, o) => sum + o.votes, 0);
  const winnerPct =
    totalVotes > 0 && winner
      ? Math.round((winner.votes / totalVotes) * 100)
      : 0;

  return (
    <AnimatePresence>
      {isWinnerModalOpen && winner && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pop-Up Hasil Pemenang Voting"
          onClick={stopCinematicRecording}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-sm"
        >
          <ConfettiBurst burstId={Date.now()} mode="victory" />

          <motion.div
            initial={{ opacity: 0, scale: 0.84, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 16 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl border-[3.5px] border-slate-900 bg-[#FFFDF5] shadow-[8px_8px_0px_0px_#0F172A] overflow-hidden text-center"
          >
            {/* Top Golden Header */}
            <div className="bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 px-5 py-4 border-b-[3px] border-slate-900">
              <div className="w-14 h-14 rounded-2xl bg-slate-900 text-yellow-300 border-2 border-white mx-auto flex items-center justify-center shadow-comic-sm mb-2">
                <Trophy className="w-8 h-8" strokeWidth={2.5} />
              </div>
              <span className="inline-flex items-center gap-1 bg-emerald-500 text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-slate-900">
                <CheckCircle2 className="w-3 h-3" strokeWidth={3} />
                100% TARGET TERCAPAI • {new Intl.NumberFormat('id-ID').format(activeEpisode.progressTarget)} BANTUAN
              </span>
              <h2 className="font-display font-bold text-2xl text-slate-900 mt-1.5 leading-tight">
                KEPUTUSAN WARGA KAMPUS!
              </h2>
            </div>

            {/* Winner Spotlight */}
            <div className="p-5 space-y-4">
              <div className="p-4 rounded-2xl bg-emerald-100 border-[2.5px] border-slate-900 shadow-comic-sm space-y-1.5 text-left">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 bg-slate-900 text-yellow-300 text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full">
                    <Sparkles className="w-3 h-3" />
                    PEMENANG VOTING • OPSI {winner.code}
                  </span>
                  <span className="font-mono text-base font-black text-emerald-800">
                    {winnerPct}%
                  </span>
                </div>

                <h3 className="font-display font-bold text-lg sm:text-xl text-slate-900 leading-snug pt-0.5">
                  &ldquo;{winner.title}&rdquo;
                </h3>
                <p className="text-xs font-bold text-slate-700">
                  Dipilih oleh {new Intl.NumberFormat('id-ID').format(winner.votes)} dari{' '}
                  {new Intl.NumberFormat('id-ID').format(totalVotes)} suara warga!
                </p>
              </div>

              {/* Final Vote Breakdown */}
              <div className="space-y-2 text-left">
                {sortedOptions.map((opt) => {
                  const pct =
                    totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                  return (
                    <div key={opt.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-extrabold text-slate-800">
                        <span className="truncate pr-2">
                          Opsi {opt.code}: {opt.title}
                        </span>
                        <span className="font-mono shrink-0">{pct}%</span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-200 rounded-full border border-slate-900 overflow-hidden">
                        <div
                          style={{ width: `${pct}%`, backgroundColor: opt.color }}
                          className="h-full rounded-full"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Episode 2 Hook */}
              <button
                type="button"
                onClick={stopCinematicRecording}
                className="w-full comic-btn bg-campus-blue hover:bg-blue-700 text-white py-3 px-4 text-xs sm:text-sm"
              >
                🎬 Eksekusi Sekarang di Cerita Episode {activeEpisode.number + 1}!
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
