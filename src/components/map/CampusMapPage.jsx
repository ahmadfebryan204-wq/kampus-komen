import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Users,
  Vote,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Crosshair,
} from 'lucide-react';
import { useCampusStore } from '../../store/useCampusStore';
import InteractiveCampusSvg from './InteractiveCampusSvg';
import LiveActivityTicker from './LiveActivityTicker';
import ActiveMissionWidget from '../mission/ActiveMissionWidget';
import FacultyWarLeaderboard from '../leaderboard/FacultyWarLeaderboard';

export default function CampusMapPage() {
  const buildings = useCampusStore((s) => s.buildings);
  const selectedBuildingId = useCampusStore((s) => s.selectedBuildingId);
  const focusedBuildingId = useCampusStore((s) => s.focusedBuildingId);
  const activeAvatarId = useCampusStore((s) => s.activeAvatarId);
  const selectBuilding = useCampusStore((s) => s.selectBuilding);
  const focusBuildingOnly = useCampusStore((s) => s.focusBuildingOnly);
  const setActiveAvatar = useCampusStore((s) => s.setActiveAvatar);
  const totalRegisteredStudents = useCampusStore((s) => s.totalRegisteredStudents);
  const studentProfile = useCampusStore((s) => s.studentProfile);
  const episodes = useCampusStore((s) => s.episodes);
  const activeEpisodeId = useCampusStore((s) => s.activeEpisodeId);

  const activeEpisode =
    episodes.find((ep) => ep.id === activeEpisodeId) || episodes[0];
  const emergencyBuildings = buildings.filter((b) => b.status === 'darurat');
  const totalVotes = activeEpisode.options.reduce((acc, opt) => acc + opt.votes, 0);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Tahap 4: Live Active Mission Widget embedded right above the Campus Map */}
      <ActiveMissionWidget />

      {/* Tahap 5: Live Activity Ticker right at the top of Campus Map */}
      <LiveActivityTicker />

      {/* Tap-to-Focus Quick Zone Pills */}
      <section aria-label="Pintasan Fokus Zona Kampus" className="space-y-1.5">
        <div className="flex items-center justify-between px-0.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wide text-slate-700">
            <Crosshair className="w-3.5 h-3.5 text-campus-blue" strokeWidth={2.5} />
            Tap-to-Focus Zona:
          </span>
          <span className="text-[11px] font-bold text-slate-500">
            Klik untuk arahkan kamera
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 pt-0.5">
          {[...buildings]
            .sort((a, b) => (b.status === 'darurat') - (a.status === 'darurat'))
            .map((b) => {
            const isEmergency = b.status === 'darurat';
            const isFocused = focusedBuildingId === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => focusBuildingOnly(b.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-slate-900 text-xs font-extrabold whitespace-nowrap shrink-0 transition-all active:translate-y-0.5 ${
                  isEmergency
                    ? 'bg-red-500 text-white shadow-[2px_2px_0px_0px_#0F172A]'
                    : isFocused
                    ? 'bg-yellow-300 text-slate-900 shadow-[2px_2px_0px_0px_#0F172A]'
                    : 'bg-white hover:bg-slate-100 text-slate-800 shadow-[1.5px_1.5px_0px_0px_#0F172A]'
                }`}
              >
                <span>{b.iconEmoji}</span>
                <span>{b.shortLabel}</span>
                {isEmergency && (
                  <span className="w-2 h-2 rounded-full bg-yellow-300 animate-ping" />
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive 2D Pan/Zoom/Tap-to-Focus Campus Map */}
      <section aria-label="Peta Kampus Interaktif">
        <InteractiveCampusSvg
          buildings={buildings}
          selectedBuildingId={selectedBuildingId}
          focusedBuildingId={focusedBuildingId}
          activeAvatarId={activeAvatarId}
          studentProfile={studentProfile}
          onSelectBuilding={selectBuilding}
          onSelectAvatar={setActiveAvatar}
        />
      </section>

      {/* Live Quick Stats Strip */}
      <section className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="comic-card-sm bg-white p-2.5 sm:p-4">
          <div className="flex items-center gap-1 text-[10.5px] sm:text-xs font-extrabold text-slate-500">
            <Users className="w-3.5 h-3.5 text-campus-blue shrink-0" strokeWidth={2.5} />
            <span className="truncate">Warga KTM</span>
          </div>
          <p className="font-display font-bold text-lg sm:text-2xl text-slate-900 mt-1">
            {new Intl.NumberFormat('id-ID').format(totalRegisteredStudents)}
          </p>
        </div>

        <div className="comic-card-sm bg-red-50 p-2.5 sm:p-4">
          <div className="flex items-center gap-1 text-[10.5px] sm:text-xs font-extrabold text-red-700">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />
            <span className="truncate">Zona Masalah</span>
          </div>
          <p className="font-display font-bold text-lg sm:text-2xl text-red-600 mt-1">
            {emergencyBuildings.length}{' '}
            <span className="text-xs sm:text-sm font-bold text-red-500">/ 6</span>
          </p>
        </div>

        <div className="comic-card-sm bg-yellow-50 p-2.5 sm:p-4">
          <div className="flex items-center gap-1 text-[10.5px] sm:text-xs font-extrabold text-amber-800">
            <Vote className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} />
            <span className="truncate">Suara Ep. {activeEpisode.number}</span>
          </div>
          <p className="font-display font-bold text-lg sm:text-2xl text-slate-900 mt-1">
            {new Intl.NumberFormat('id-ID').format(totalVotes)}
          </p>
        </div>
      </section>

      {/* Tahap 5: Leaderboard "Fakultas Paling Kompak" (Perang Fakultas) */}
      <FacultyWarLeaderboard />

      {/* 6 Campus Zones Directory Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900">
            Direktori 6 Zona & Gedung Kampus
          </h2>
          <span className="text-xs font-bold text-slate-500">Tap untuk buka Bottom Sheet</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {buildings.map((building, index) => {
            const isEmergency = building.status === 'darurat';
            const isDone = building.status === 'selesai';
            return (
              <motion.button
                key={building.id}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
                onClick={() => selectBuilding(building.id)}
                className={`text-left p-4 rounded-2xl border-2 border-slate-900 shadow-comic-sm transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none ${
                  isEmergency
                    ? 'bg-red-50 ring-2 ring-red-500'
                    : isDone
                    ? 'bg-emerald-50'
                    : 'bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-slate-900 text-yellow-300">
                    {building.iconEmoji} {building.zoneCode}
                  </span>
                  {isEmergency ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-white bg-red-600 border-[1.5px] border-slate-900 px-2 py-0.5 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full bg-yellow-300 animate-ping" />
                      Zona Masalah Aktif
                    </span>
                  ) : isDone ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-white bg-emerald-500 border-[1.5px] border-slate-900 px-2 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" />
                      Terselesaikan
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-slate-700 bg-slate-100 border-[1.5px] border-slate-900 px-2 py-0.5 rounded-full">
                      <MapPin className="w-3 h-3" />
                      Kondusif
                    </span>
                  )}
                </div>

                <h3 className="font-display font-bold text-base text-slate-900 leading-snug">
                  {building.name}
                </h3>
                <p className="text-xs font-medium text-slate-600 mt-1 line-clamp-2">
                  {building.summary}
                </p>

                <div className="mt-3 pt-2.5 border-t border-slate-200 flex items-center justify-between text-xs font-extrabold">
                  <span className="text-slate-600">
                    👥 {building.crowdCount} mahasiswa
                  </span>
                  <span className="inline-flex items-center gap-1 text-campus-blue">
                    {isEmergency ? 'Bantu Misi' : 'Lihat Detail'}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
