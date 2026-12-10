import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Users,
  AlertTriangle,
  MapPin,
  ArrowRight,
  Flame,
  Sparkles,
  Laugh,
} from 'lucide-react';
import { ONLINE_CITIZENS } from '../services/dataService';
import { useCampus } from '../context/CampusContext';

export default function BuildingSheet() {
  const {
    buildings,
    selectedBuildingId,
    setSelectedBuildingId,
    setActiveTab,
    activeEpisode,
    userKtm,
    remoteCitizens,
  } = useCampus();

  const building = buildings.find((b) => b.id === selectedBuildingId);

  return (
    <AnimatePresence>
      {building && (() => {
        const isCrisis = building.status === 'active_crisis';
        const isGkb = building.id === 'gkb';
        const baseCitizens =
          Array.isArray(remoteCitizens) && remoteCitizens.length > 0
            ? remoteCitizens
            : ONLINE_CITIZENS;
        const citizensHere = [
          ...baseCitizens.filter((c) => c.zoneId === building.id),
          ...(userKtm && building.id === (activeEpisode.crisisBuildingId || 'gkb')
            ? [{ id: 'self', username: userKtm.username, faculty: 'Warga Terdaftar' }]
            : []),
        ];

        return (
          <div className="fixed inset-0 z-50 flex items-end justify-center">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedBuildingId(null)}
              className="absolute inset-0 bg-[#1E293B]/60 backdrop-blur-[2px]"
            />

            {/* Bottom Sheet Drawer */}
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`Detail ${building.name}`}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 390, damping: 34 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.35 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 85 || info.velocity.y > 400) {
                  setSelectedBuildingId(null);
                }
              }}
              className="relative w-full max-w-xl bg-[#FFFDF5] border-t-[3px] sm:border-x-[3px] border-[#1E293B] rounded-t-3xl shadow-[0_-8px_28px_rgba(30,41,59,0.3)] px-4 sm:px-6 pt-3 pb-7 max-h-[88vh] overflow-y-auto"
            >
              {/* Drag Handle */}
              <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto mb-3.5 cursor-grab" />

              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl border-[2.5px] border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B] flex items-center justify-center text-2xl shrink-0 ${
                      isCrisis ? 'bg-[#FB7185]' : 'bg-[#FACC15]'
                    }`}
                  >
                    {building.emoji}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className="font-mono text-[10px] font-bold bg-[#1E293B] text-[#FACC15] px-2 py-0.5 rounded-md">
                        {building.zoneCode}
                      </span>
                      {isCrisis ? (
                        <span className="comic-badge bg-[#FB7185] text-white">
                          <AlertTriangle className="w-3.5 h-3.5" strokeWidth={2.6} />
                          ZONA MASALAH AKTIF
                        </span>
                      ) : building.upcomingLabel ? (
                        <span className="comic-badge bg-[#FACC15] text-[#1E293B]">
                          <Sparkles className="w-3.5 h-3.5" />
                          {building.upcomingLabel}
                        </span>
                      ) : (
                        <span className="comic-badge bg-[#34D399] text-[#1E293B]">
                          <MapPin className="w-3.5 h-3.5" />
                          AMAN &amp; KONDUSIF
                        </span>
                      )}
                    </div>
                    <h3 className="font-display font-bold text-xl sm:text-2xl text-[#1E293B] leading-tight">
                      {building.name}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedBuildingId(null)}
                  aria-label="Tutup detail gedung"
                  className="w-11 h-11 rounded-xl bg-white hover:bg-slate-100 border-2 border-[#1E293B] shadow-[2px_2px_0px_#1E293B] flex items-center justify-center shrink-0"
                >
                  <X className="w-5 h-5 text-[#1E293B]" strokeWidth={2.6} />
                </button>
              </div>

              {/* Honest Zone Presence Info (0 fake student counts!) */}
              <div className="mt-4 p-3.5 rounded-2xl bg-white border-2 border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B] space-y-2.5">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-[#1E293B]">
                  <Users className="w-4 h-4 text-[#2563EB] shrink-0" strokeWidth={2.5} />
                  <span>
                    {citizensHere.length > 0
                      ? `${citizensHere.length} Warga terdaftar di zona ini`
                      : 'Belum ada warga terdaftar di zona ini — cetak KTM agar avatarmu tampil!'}
                  </span>
                </div>

                {citizensHere.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100">
                    {citizensHere.map((c) => (
                      <span
                        key={c.id}
                        className="text-[11px] font-bold bg-[#FFFDF5] border border-[#1E293B] rounded-full px-2.5 py-0.5 text-[#1E293B]"
                      >
                        {c.username} • {c.faculty}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Hilarious College Description */}
              <div className="mt-3.5 p-3.5 rounded-2xl bg-[#FEF9C3] border-2 border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B]">
                <div className="flex items-center gap-1.5 text-[11px] font-black uppercase text-amber-900 mb-1">
                  <Laugh className="w-4 h-4" strokeWidth={2.5} />
                  Deskripsi Khas Anak Kuliahan
                </div>
                <p className="text-xs sm:text-sm font-semibold text-[#1E293B] leading-relaxed">
                  {building.description}
                </p>
              </div>

              {/* Special Crisis Card & CTA for GKB / Active Crisis Building */}
              {(isCrisis || (isGkb && activeEpisode.number === 1)) && (
                <div className="mt-4 p-4 rounded-2xl bg-[#FFF1F2] border-[2.5px] border-[#E11D48] shadow-[4px_4px_0px_#E11D48] space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-black uppercase text-[#BE123C]">
                    <Flame className="w-4 h-4 animate-bounce" strokeWidth={2.6} />
                    Ringkasan Krisis Episode {activeEpisode.number}
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-[#1E293B] leading-relaxed">
                    {building.crisisSummary || activeEpisode.summary}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBuildingId(null);
                      setActiveTab('mission');
                    }}
                    className="w-full comic-btn bg-[#FACC15] hover:bg-yellow-400 text-[#1E293B] py-3 px-4 text-xs sm:text-sm font-black"
                  >
                    <span>Masuk Ruang Kelas &amp; Vote Solusi</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2.8} />
                  </button>
                </div>
              )}

              {/* Bottom Controls */}
              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBuildingId(null);
                    setActiveTab('mading');
                  }}
                  className="flex-1 comic-btn bg-white hover:bg-slate-100 text-[#1E293B] py-2.5 text-xs sm:text-sm"
                >
                  Cek Obrolan Mading
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedBuildingId(null)}
                  className="comic-btn bg-[#38BDF8] hover:bg-sky-400 text-[#1E293B] px-5 py-2.5 text-xs sm:text-sm"
                >
                  Tutup
                </button>
              </div>
            </motion.div>
          </div>
        );
      })()}
    </AnimatePresence>
  );
}
