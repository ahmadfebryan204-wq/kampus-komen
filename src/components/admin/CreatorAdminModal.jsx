import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  SlidersHorizontal,
  Lock,
  Unlock,
  Copy,
  RotateCcw,
  Radio,
} from 'lucide-react';
import { useCampusStore } from '../../store/useCampusStore';
import { campusService } from '../../services/campusService';

export default function CreatorAdminModal() {
  const isAdminOpen = useCampusStore((s) => s.isAdminOpen);
  const setAdminOpen = useCampusStore((s) => s.setAdminOpen);
  const episodes = useCampusStore((s) => s.episodes);
  const activeEpisodeId = useCampusStore((s) => s.activeEpisodeId);
  const buildings = useCampusStore((s) => s.buildings);
  const setActiveEpisode = useCampusStore((s) => s.setActiveEpisode);
  const updateBuildingStatus = useCampusStore((s) => s.updateBuildingStatus);
  const toggleEpisodeLock = useCampusStore((s) => s.toggleEpisodeLock);
  const simulateMissionComplete = useCampusStore((s) => s.simulateMissionComplete);
  const resetDemoData = useCampusStore((s) => s.resetDemoData);
  const showToast = useCampusStore((s) => s.showToast);

  const activeEpisode =
    episodes.find((ep) => ep.id === activeEpisodeId) || episodes[0];
  const providerInfo = campusService.getProviderInfo();

  const handleCopyWinnerSummary = async () => {
    const sorted = [...activeEpisode.options].sort((a, b) => b.votes - a.votes);
    const total = sorted.reduce((sum, o) => sum + o.votes, 0);
    const winner = sorted[0];
    const pct = total > 0 ? Math.round((winner.votes / total) * 100) : 0;

    const summary = [
      `=== RINGKASAN HASIL VOTING KAMPUS KOMEN ===`,
      `Episode: ${activeEpisode.badge}`,
      `Total Suara: ${total}`,
      `Pemenang Sementara: Opsi ${winner.code} (${pct}% / ${winner.votes} suara)`,
      `Solusi Terpilih: ${winner.title}`,
      `Detail: ${winner.description}`,
      `Siap dijadikan adegan pembuka untuk Episode ${activeEpisode.number + 1}!`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(summary);
      showToast('Ringkasan pemenang voting berhasil disalin untuk naskah TikTok!', 'success');
    } catch {
      showToast(`Pemenang saat ini: Opsi ${winner.code} (${pct}%)`, 'info');
    }
  };

  return (
    <AnimatePresence>
      {isAdminOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAdminOpen(false)}
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ y: 80, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 80, opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            className="relative w-full sm:max-w-xl bg-[#FFFDF5] border-t-[3px] sm:border-[3px] border-slate-900 rounded-t-3xl sm:rounded-3xl shadow-comic-lg p-5 max-h-[88vh] overflow-y-auto space-y-5"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase bg-slate-900 text-yellow-300 px-2.5 py-0.5 rounded-full">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Panel Kontrol Kreator
                </span>
                <h3 className="font-display font-bold text-xl text-slate-900 mt-1">
                  Atur Episode & Peta Kampus Live
                </h3>
                <p className="text-xs font-semibold text-slate-500">
                  Mode Data: <span className="font-mono uppercase">{providerInfo.mode}</span> (localStorage • Siap sambung Supabase)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAdminOpen(false)}
                aria-label="Tutup panel kreator"
                className="w-9 h-9 rounded-xl bg-white border-2 border-slate-900 shadow-[2px_2px_0px_0px_#0F172A] flex items-center justify-center"
              >
                <X className="w-5 h-5" strokeWidth={2.5} />
              </button>
            </div>

            {/* Active Episode Switcher */}
            <div className="space-y-2">
              <h4 className="text-xs font-black uppercase text-slate-600">
                1. Pilih Episode Aktif
              </h4>
              <div className="space-y-2">
                {episodes
                  .filter((ep) => ep.number >= 1)
                  .map((ep) => {
                    const isActive = ep.id === activeEpisodeId;
                    return (
                      <button
                        key={ep.id}
                        type="button"
                        onClick={() => setActiveEpisode(ep.id)}
                        className={`w-full text-left p-3 rounded-xl border-2 border-slate-900 flex items-center justify-between gap-2 transition-all ${
                          isActive
                            ? 'bg-yellow-200 shadow-[2px_2px_0px_0px_#0F172A]'
                            : 'bg-white hover:bg-slate-50'
                        }`}
                      >
                        <span className="text-xs font-extrabold text-slate-900">
                          {ep.badge}
                        </span>
                        {isActive && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase bg-red-500 text-white px-2 py-0.5 rounded-full shrink-0">
                            <Radio className="w-3 h-3" />
                            Aktif
                          </span>
                        )}
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* Building Status Controls */}
            <div className="space-y-2">
              <h4 className="text-xs font-black uppercase text-slate-600">
                2. Ubah Status Zona di Peta Kampus
              </h4>
              <div className="space-y-2">
                {buildings.map((b) => (
                  <div
                    key={b.id}
                    className="p-2.5 rounded-xl bg-white border-2 border-slate-900 flex flex-wrap items-center justify-between gap-2"
                  >
                    <span className="text-xs font-extrabold text-slate-900">
                      {b.name}
                    </span>
                    <div className="flex items-center gap-1">
                      {[
                        { id: 'normal', label: 'Normal', cls: 'bg-sky-200' },
                        { id: 'darurat', label: 'Darurat', cls: 'bg-red-500 text-white' },
                        { id: 'selesai', label: 'Selesai', cls: 'bg-emerald-400' },
                      ].map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => updateBuildingStatus(b.id, st.id)}
                          className={`text-[11px] font-extrabold px-2.5 py-1 rounded-lg border border-slate-900 transition-opacity ${
                            b.status === st.id
                              ? `${st.cls} opacity-100`
                              : 'bg-slate-100 text-slate-500 opacity-65 hover:opacity-100'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Creator Utilities */}
            <div className="pt-2 border-t-2 border-slate-200 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  simulateMissionComplete(
                    activeEpisode.id,
                    activeEpisode.progressCurrent < activeEpisode.progressTarget
                  )
                }
                className="comic-btn bg-emerald-300 hover:bg-emerald-400 text-slate-900 px-3.5 py-2 text-xs flex-1"
              >
                {activeEpisode.progressCurrent >= activeEpisode.progressTarget
                  ? '🔄 Kembalikan Misi Aktif'
                  : '🏆 Simulasi 100% Selesai'}
              </button>

              <button
                type="button"
                onClick={() => toggleEpisodeLock(activeEpisode.id)}
                className="comic-btn bg-amber-300 hover:bg-amber-400 text-slate-900 px-3.5 py-2 text-xs flex-1"
              >
                {activeEpisode.votingLocked ? (
                  <>
                    <Unlock className="w-4 h-4" />
                    Buka Voting
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Kunci Voting
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleCopyWinnerSummary}
                className="comic-btn bg-campus-blue hover:bg-blue-700 text-white px-3.5 py-2 text-xs flex-1"
              >
                <Copy className="w-4 h-4" />
                Salin Hasil Naskah
              </button>

              <button
                type="button"
                onClick={resetDemoData}
                className="comic-btn bg-white hover:bg-red-50 text-red-600 px-3.5 py-2 text-xs w-full sm:w-auto"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Demo
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
