import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Zap, Check, Sparkles } from 'lucide-react';
import {
  CAMPUS_FACULTIES,
  STUDENT_AVATARS,
  AVATAR_BG_COLORS,
} from '../../data/mockData';
import { useCampusStore } from '../../store/useCampusStore';
import StudentAvatarSvg from './StudentAvatarSvg';

export default function QuickOnboardingModal() {
  const isOnboardingOpen = useCampusStore((s) => s.isOnboardingOpen);
  const onboardingReason = useCampusStore((s) => s.onboardingReason);
  const pendingAction = useCampusStore((s) => s.pendingAction);
  const closeOnboarding = useCampusStore((s) => s.closeOnboarding);
  const registerStudent = useCampusStore((s) => s.registerStudent);

  const [username, setUsername] = useState('');
  const [majorId, setMajorId] = useState('teknik');
  const [avatarId, setAvatarId] = useState('skripsi');
  const [avatarBg, setAvatarBg] = useState('#FEF08A');

  const handleAvatarSelect = (av) => {
    setAvatarId(av.id);
    setAvatarBg(av.defaultBg);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    registerStudent({
      username,
      majorId,
      avatarId,
      avatarBg,
    });
  };

  const selectedFaculty =
    CAMPUS_FACULTIES.find((f) => f.id === majorId) || CAMPUS_FACULTIES[0];

  return (
    <AnimatePresence>
      {isOnboardingOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeOnboarding}
            className="absolute inset-0 bg-slate-900/65 backdrop-blur-[2px]"
          />

          {/* Fast Onboarding Card */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Pendaftaran Cepat Warga Kampus Komen"
            initial={{ y: 70, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 70, opacity: 0, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="relative w-full sm:max-w-lg bg-[#FFFDF5] border-t-[3px] sm:border-[3px] border-slate-900 rounded-t-3xl sm:rounded-3xl shadow-comic-lg overflow-hidden max-h-[92vh] overflow-y-auto"
          >
            {/* Top Speed Strip */}
            <div className="bg-campus-blue text-white px-4 sm:px-5 py-3 border-b-2 border-slate-900 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="inline-flex items-center gap-1 bg-yellow-300 text-slate-900 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-slate-900 shrink-0">
                  <Zap className="w-3 h-3 fill-current" />
                  Kilat &lt; 10 Detik
                </span>
                <span className="text-xs font-extrabold text-blue-100 truncate">
                  Tanpa Email • Langsung Dapat NIM!
                </span>
              </div>

              <button
                type="button"
                onClick={closeOnboarding}
                aria-label="Tutup modal pendaftaran"
                className="w-8 h-8 rounded-xl bg-white text-slate-900 border-2 border-slate-900 flex items-center justify-center shrink-0 hover:bg-slate-100"
              >
                <X className="w-4 h-4" strokeWidth={2.6} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4">
              {/* Context Banner & Mini Live Avatar Preview */}
              <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-yellow-50 border-2 border-slate-900">
                <div className="w-16 h-16 rounded-2xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_#0F172A] overflow-hidden shrink-0">
                  <StudentAvatarSvg avatarId={avatarId} bgColor={avatarBg} />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display font-bold text-lg text-slate-900 leading-tight">
                    Daftar Warga Kampus Komen
                  </h3>
                  <p className="text-xs font-semibold text-slate-600 leading-snug mt-0.5">
                    {onboardingReason}
                  </p>
                  <p className="font-mono text-[11px] font-bold text-campus-blue mt-1">
                    NIM Otomatis: 2026-KK-XXXX • {selectedFaculty.name}
                  </p>
                </div>
              </div>

              {/* 1. Username / Nama Panggilan */}
              <div>
                <label className="block text-xs font-black uppercase text-slate-800 mb-1">
                  1. Username TikTok / Nama Panggilan *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-extrabold text-slate-400 text-sm">
                    @
                  </span>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="dina.skripsi"
                    className="comic-input pl-8 text-base font-bold"
                    maxLength={28}
                  />
                </div>
              </div>

              {/* 2. Pilih Fakultas / Kubu */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-black uppercase text-slate-800">
                    2. Pilih Fakultas / Kubu Kamu
                  </label>
                  <span className="text-[10px] font-bold text-slate-500">
                    Bela kubumu di komentar!
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CAMPUS_FACULTIES.map((fac) => {
                    const selected = majorId === fac.id;
                    return (
                      <button
                        key={fac.id}
                        type="button"
                        onClick={() => setMajorId(fac.id)}
                        className={`text-left p-2 rounded-xl border-2 border-slate-900 flex items-center gap-2 transition-all ${
                          selected
                            ? 'bg-yellow-200 shadow-[2px_2px_0px_0px_#0F172A] -translate-y-0.5'
                            : 'bg-white hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className="w-7 h-7 rounded-lg border border-slate-900 flex items-center justify-center text-sm shrink-0 text-white"
                          style={{ backgroundColor: fac.color }}
                        >
                          {fac.icon}
                        </span>
                        <span className="text-xs font-extrabold text-slate-900 leading-tight line-clamp-2">
                          {fac.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Pilih Karakter Avatar SVG + Warna Latar */}
              <div className="space-y-2.5">
                <label className="block text-xs font-black uppercase text-slate-800">
                  3. Pilih Karakter & Warna Latar
                </label>

                <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
                  {STUDENT_AVATARS.map((av) => {
                    const selected = avatarId === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => handleAvatarSelect(av)}
                        title={av.label}
                        className={`p-1 rounded-xl border-2 border-slate-900 transition-all flex flex-col items-center ${
                          selected
                            ? 'bg-slate-900 text-yellow-300 shadow-[2px_2px_0px_0px_#1D4ED8] -translate-y-0.5'
                            : 'bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-lg overflow-hidden border border-slate-900">
                          <StudentAvatarSvg
                            avatarId={av.id}
                            bgColor={selected ? avatarBg : av.defaultBg}
                          />
                        </div>
                        <span className="text-[9px] font-extrabold mt-1 line-clamp-1 px-0.5">
                          {av.label.split(' ')[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Color Swatches */}
                <div className="flex items-center justify-between gap-2 bg-white border-2 border-slate-900 rounded-xl px-3 py-2">
                  <span className="text-[11px] font-extrabold text-slate-600">
                    Warna Latar:
                  </span>
                  <div className="flex items-center gap-2">
                    {AVATAR_BG_COLORS.map((col) => {
                      const active = avatarBg === col.hex;
                      return (
                        <button
                          key={col.id}
                          type="button"
                          aria-label={`Warna ${col.label}`}
                          onClick={() => setAvatarBg(col.hex)}
                          style={{ backgroundColor: col.hex }}
                          className={`w-6 h-6 rounded-full border-2 border-slate-900 flex items-center justify-center transition-transform ${
                            active ? 'scale-120 ring-2 ring-campus-blue' : 'hover:scale-110'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5 text-slate-900" strokeWidth={3} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-1 space-y-2">
                <button
                  type="submit"
                  className="w-full comic-btn bg-yellow-300 hover:bg-yellow-400 text-slate-900 py-3 px-5 text-sm sm:text-base"
                >
                  <Sparkles className="w-4 h-4" strokeWidth={2.6} />
                  <span>
                    {pendingAction
                      ? 'Cetak KTM & Lanjutkan Aksiku!'
                      : 'Cetak KTM Digital Sekarang!'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={closeOnboarding}
                  className="w-full text-center text-xs font-bold text-slate-500 hover:text-slate-800 py-1"
                >
                  Nanti dulu, mau lihat-lihat peta saja
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
