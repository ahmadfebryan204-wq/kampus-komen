import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  AlertTriangle,
  CheckCircle2,
  MapPin,
  Users,
  Flame,
  History,
  ArrowRight,
  Laugh,
} from 'lucide-react';
import { CAMPUS_CROWD_AVATARS } from '../../data/mockData';
import { useCampusStore } from '../../store/useCampusStore';

const STATUS_META = {
  darurat: {
    label: 'ZONA MASALAH AKTIF',
    badgeClass: 'bg-red-600 text-white',
    icon: AlertTriangle,
  },
  selesai: {
    label: 'MASALAH TERSELESAIKAN',
    badgeClass: 'bg-emerald-500 text-white',
    icon: CheckCircle2,
  },
  normal: {
    label: 'ZONA KONDUSIF',
    badgeClass: 'bg-sky-200 text-slate-900',
    icon: MapPin,
  },
};

export default function BuildingDetailModal() {
  const selectedBuildingId = useCampusStore((s) => s.selectedBuildingId);
  const buildings = useCampusStore((s) => s.buildings);
  const selectBuilding = useCampusStore((s) => s.selectBuilding);
  const setActiveTab = useCampusStore((s) => s.setActiveTab);
  const runWithIdentity = useCampusStore((s) => s.runWithIdentity);

  const building = buildings.find((b) => b.id === selectedBuildingId);

  return (
    <AnimatePresence>
      {building && (() => {
        const meta = STATUS_META[building.status] || STATUS_META.normal;
        const StatusIcon = meta.icon;
        const zoneStudents = CAMPUS_CROWD_AVATARS.filter(
          (av) => av.zoneId === building.id
        );

        return (
          <div className="fixed inset-0 z-50 flex items-end justify-center">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => selectBuilding(null)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-[2px]"
            />

            {/* Slide-Up Bottom Sheet */}
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`Detail ${building.name}`}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
              drag="y"
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.35 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 90 || info.velocity.y > 420) {
                  selectBuilding(null);
                }
              }}
              className="relative w-full max-w-xl bg-[#FFFDF5] border-t-[3px] sm:border-x-[3px] border-slate-900 rounded-t-3xl shadow-[0_-8px_28px_rgba(15,23,42,0.28)] px-4 sm:px-6 pt-3 pb-6 max-h-[88vh] overflow-y-auto"
            >
              {/* Bottom Sheet Drag Handle */}
              <div className="w-12 h-1.5 bg-slate-300 rounded-full mx-auto mb-3.5 cursor-grab active:cursor-grabbing" />

              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-12 h-12 rounded-2xl border-2 border-slate-900 shadow-comic-sm flex items-center justify-center text-2xl shrink-0 ${
                      building.status === 'darurat'
                        ? 'bg-red-100'
                        : 'bg-yellow-200'
                    }`}
                  >
                    {building.iconEmoji || '🏛️'}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-900 text-yellow-300">
                        {building.zoneCode}
                      </span>
                      <span className={`comic-badge ${meta.badgeClass}`}>
                        <StatusIcon className="w-3.5 h-3.5" strokeWidth={2.5} />
                        {meta.label}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-xl sm:text-2xl text-slate-900 leading-tight">
                      {building.name}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => selectBuilding(null)}
                  aria-label="Tutup detail gedung"
                  className="w-9 h-9 rounded-xl bg-white hover:bg-slate-100 border-2 border-slate-900 shadow-[2px_2px_0px_0px_#0F172A] flex items-center justify-center shrink-0"
                >
                  <X className="w-5 h-5" strokeWidth={2.5} />
                </button>
              </div>

              {/* Crowd Count + Active Students in This Zone */}
              <div className="mt-4 p-3.5 rounded-2xl bg-white border-2 border-slate-900 shadow-comic-sm space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-extrabold text-campus-blue">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 border border-slate-900" />
                    </span>
                    <Users className="w-4 h-4" strokeWidth={2.5} />
                    <span>{building.crowdCount} Mahasiswa di lokasi ini</span>
                  </div>
                </div>

                {zoneStudents.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1 border-t border-slate-100">
                    {zoneStudents.map((st) => (
                      <span
                        key={st.id}
                        className="inline-flex items-center gap-1 text-[11px] font-bold bg-slate-100 border border-slate-900 rounded-full px-2.5 py-0.5 text-slate-800"
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: st.shirt }}
                        />
                        {st.username} - {st.faculty}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Hilarious College Description */}
              <div className="mt-3.5 p-3.5 rounded-2xl bg-yellow-50 border-2 border-slate-900 shadow-comic-sm">
                <div className="flex items-center gap-1.5 text-xs font-black uppercase text-amber-800 mb-1">
                  <Laugh className="w-4 h-4" strokeWidth={2.5} />
                  Fakta Kocak Anak Kampus
                </div>
                <p className="text-sm font-semibold text-slate-800 leading-relaxed">
                  {building.summary}
                </p>
              </div>

              {/* Active Problem Alert + Primary CTA "Bantu Selesaikan Masalah" */}
              {building.status === 'darurat' && (
                <div className="mt-4 p-4 rounded-2xl bg-red-50 border-2 border-red-600 shadow-[3px_3px_0px_0px_#DC2626]">
                  <div className="flex items-center gap-2 text-xs font-black uppercase text-red-700 mb-1">
                    <Flame className="w-4 h-4 animate-bounce" strokeWidth={2.5} />
                    Situasi Darurat Episode Ini
                  </div>
                  <p className="text-sm font-bold text-slate-900 leading-relaxed">
                    {building.activeIncident || building.alertBubble}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      selectBuilding(null);
                      runWithIdentity(
                        'Ambil KTM kilat (< 10 detik) buat ikut menyelesaikan krisis ini!',
                        () => setActiveTab('misi')
                      );
                    }}
                    className="mt-3.5 w-full comic-btn bg-yellow-300 hover:bg-yellow-400 text-slate-900 py-3 px-4 text-sm sm:text-base"
                  >
                    <span>Bantu Selesaikan Masalah</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={2.8} />
                  </button>
                </div>
              )}

              {/* Zone History */}
              <div className="mt-4">
                <h4 className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-600 mb-2">
                  <History className="w-4 h-4" strokeWidth={2.5} />
                  Jejak Kejadian di Zona Ini
                </h4>
                <div className="space-y-1.5">
                  {building.history.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border-2 border-slate-900 text-xs sm:text-sm"
                    >
                      <span className="font-mono font-bold bg-yellow-200 border border-slate-900 px-2 py-0.5 rounded-md shrink-0 text-[11px]">
                        {item.ep}
                      </span>
                      <p className="font-medium text-slate-700 leading-snug">
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Secondary Actions */}
              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    selectBuilding(null);
                    setActiveTab('mading');
                  }}
                  className="flex-1 comic-btn bg-white hover:bg-slate-100 text-slate-900 py-2.5 text-xs sm:text-sm"
                >
                  Intip Obrolan di Mading
                </button>
                <button
                  type="button"
                  onClick={() => selectBuilding(null)}
                  className="comic-btn bg-campus-blue hover:bg-blue-700 text-white px-5 py-2.5 text-xs sm:text-sm"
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
