import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Sparkles, IdCard, Check, Palette, Zap } from 'lucide-react';
import {
  FACULTIES,
  AVATAR_STYLES,
  AVATAR_BG_PALETTE,
} from '../services/dataService';
import { useCampus } from '../context/CampusContext';
import AvatarIllustration from './AvatarIllustration';

export default function OnboardingModal() {
  const { onboarding, closeOnboarding, saveUserKtm } = useCampus();

  const [username, setUsername] = useState('');
  const [facultyId, setFacultyId] = useState(FACULTIES[0].id);
  const [avatarId, setAvatarId] = useState(AVATAR_STYLES[0].id);
  const [avatarBg, setAvatarBg] = useState(AVATAR_BG_PALETTE[1].hex);
  const [error, setError] = useState('');

  useEffect(() => {
    if (onboarding.open) {
      setError('');
    }
  }, [onboarding.open]);

  const selectedFaculty =
    FACULTIES.find((f) => f.id === facultyId) || FACULTIES[0];
  const displayHandle = username.trim()
    ? `@${username.trim().replace(/^@+/, '').replace(/\s+/g, '_')}`
    : '@username_kamu';

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = username.trim().replace(/^@+/, '');
    if (cleaned.length < 2) {
      setError('Isi username sosmed (TikTok / YouTube) atau panggilan minimal 2 karakter ya!');
      return;
    }
    const ok = saveUserKtm({
      username: cleaned,
      facultyId,
      avatarId,
      avatarBg,
    });
    if (ok) {
      setUsername('');
      setError('');
    }
  };

  return (
    <AnimatePresence>
      {onboarding.open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Onboarding Kilat Warga Kampus"
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeOnboarding}
            className="absolute inset-0 bg-[#1E293B]/75 backdrop-blur-sm"
          />

          {/* Neo-Brutalist Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ type: 'spring', stiffness: 410, damping: 30 }}
            className="relative w-full max-w-md bg-[#FFFDF5] border-[3px] border-[#1E293B] rounded-3xl shadow-[6px_6px_0px_#1E293B] overflow-hidden max-h-[92vh] flex flex-col"
          >
            {/* Header */}
            <div className="bg-[#FACC15] px-4 py-3.5 border-b-[2.5px] border-[#1E293B] flex items-start justify-between gap-2 shrink-0">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-white border-2 border-[#1E293B] shadow-[2px_2px_0px_#1E293B] flex items-center justify-center shrink-0">
                  <IdCard className="w-5 h-5 text-[#1E293B]" strokeWidth={2.6} />
                </div>
                <div className="min-w-0">
                  <div className="inline-flex items-center gap-1 bg-[#1E293B] text-[#FACC15] text-[10px] font-black uppercase px-2 py-0.5 rounded-full mb-0.5">
                    <Zap className="w-3 h-3" />
                    Kilat &lt; 10 Detik • Tanpa Email
                  </div>
                  <h2 className="font-display font-bold text-lg text-[#1E293B] leading-tight">
                    Bikin KTM Digital Dulu!
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={closeOnboarding}
                aria-label="Tutup pendaftaran KTM"
                className="w-11 h-11 rounded-xl bg-white hover:bg-slate-100 border-2 border-[#1E293B] shadow-[2px_2px_0px_#1E293B] flex items-center justify-center shrink-0"
              >
                <X className="w-4 h-4 text-[#1E293B]" strokeWidth={2.8} />
              </button>
            </div>

            {/* Form Body */}
            <form
              onSubmit={handleSubmit}
              className="p-4 space-y-4 overflow-y-auto"
            >
              {/* Contextual Trigger Reason */}
              {onboarding.reason && (
                <div className="p-2.5 rounded-xl bg-[#E0F2FE] border-2 border-[#1E293B] text-xs font-bold text-[#1E293B] leading-snug">
                  {onboarding.reason}
                </div>
              )}

              {/* Live Mini KTM Preview */}
              <div className="p-3 rounded-2xl bg-white border-2 border-[#1E293B] shadow-[3px_3px_0px_#1E293B] flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl border-2 border-[#1E293B] overflow-hidden shrink-0">
                  <AvatarIllustration
                    avatarId={avatarId}
                    bgColor={avatarBg}
                    rounded="12"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-mono text-[10px] font-bold bg-[#1E293B] text-[#FACC15] px-1.5 py-0.5 rounded">
                      NIM: 2026-KK-XXXX
                    </span>
                    <span className="text-[10px] font-extrabold text-slate-500">
                      Preview KTM
                    </span>
                  </div>
                  <p className="font-display font-bold text-base text-[#1E293B] truncate mt-0.5">
                    {displayHandle}
                  </p>
                  <span
                    style={{
                      backgroundColor: selectedFaculty.color,
                      color: selectedFaculty.badgeText,
                    }}
                    className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full border border-[#1E293B] mt-0.5"
                  >
                    <span>{selectedFaculty.icon}</span>
                    <span>{selectedFaculty.name}</span>
                  </span>
                </div>
              </div>

              {/* 1. Username Input */}
              <div className="space-y-1.5">
                <label
                  htmlFor="onboarding-username"
                  className="block text-xs font-black uppercase tracking-wide text-[#1E293B]"
                >
                  1. Username TikTok / YouTube / Panggilan
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 font-display font-bold text-base text-slate-500 select-none">
                    @
                  </span>
                  <input
                    id="onboarding-username"
                    type="text"
                    maxLength={24}
                    autoComplete="off"
                    placeholder="dina.skripsi"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (error) setError('');
                    }}
                    className="comic-input pl-8 pr-3.5 py-2.5 text-sm font-bold"
                  />
                </div>
                {error && (
                  <p className="text-xs font-extrabold text-[#E11D48]">
                    {error}
                  </p>
                )}
              </div>

              {/* 2. Choose Faculty (6 exact faculties) */}
              <div className="space-y-1.5">
                <span className="block text-xs font-black uppercase tracking-wide text-[#1E293B]">
                  2. Pilih Fakultas / Kubu (Wajib)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {FACULTIES.map((fac) => {
                    const active = fac.id === facultyId;
                    return (
                      <button
                        key={fac.id}
                        type="button"
                        onClick={() => setFacultyId(fac.id)}
                        style={{
                          backgroundColor: active ? fac.lightBg : '#FFFFFF',
                        }}
                        className={`relative flex items-center gap-2 px-2.5 py-2 rounded-xl border-2 text-left transition-all min-h-[44px] ${
                          active
                            ? 'border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B] -translate-y-0.5'
                            : 'border-slate-300 hover:border-[#1E293B]'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: fac.color }}
                          className="w-7 h-7 rounded-lg border border-[#1E293B] flex items-center justify-center text-sm shrink-0"
                        >
                          {fac.icon}
                        </span>
                        <span className="text-[11px] font-extrabold text-[#1E293B] leading-tight pr-3">
                          {fac.name}
                        </span>
                        {active && (
                          <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-[#1E293B] text-[#FACC15] flex items-center justify-center">
                            <Check className="w-2.5 h-2.5" strokeWidth={3.5} />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Choose Avatar SVG (6 styles) */}
              <div className="space-y-1.5">
                <span className="block text-xs font-black uppercase tracking-wide text-[#1E293B]">
                  3. Pilih Karakter Avatar
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {AVATAR_STYLES.map((av) => {
                    const active = av.id === avatarId;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => setAvatarId(av.id)}
                        className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border-2 transition-all ${
                          active
                            ? 'bg-[#FEF9C3] border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B] -translate-y-0.5'
                            : 'bg-white border-slate-300 hover:border-[#1E293B]'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-lg border border-[#1E293B] overflow-hidden">
                          <AvatarIllustration
                            avatarId={av.id}
                            bgColor={avatarBg}
                            rounded="10"
                          />
                        </div>
                        <span className="text-[10.5px] font-extrabold text-[#1E293B] leading-tight">
                          {av.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Avatar Background Color (44x44px touch targets) */}
              <div className="bg-white border-2 border-[#1E293B] rounded-xl px-3 py-2 space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase text-[#1E293B]">
                  <Palette className="w-3.5 h-3.5" />
                  Warna Latar
                </span>
                <div className="flex flex-wrap items-center justify-between gap-1">
                  {AVATAR_BG_PALETTE.map((swatch) => {
                    const selected = avatarBg === swatch.hex;
                    return (
                      <button
                        key={swatch.id}
                        type="button"
                        aria-label={`Pilih warna ${swatch.label}`}
                        onClick={() => setAvatarBg(swatch.hex)}
                        className="w-11 h-11 rounded-xl flex items-center justify-center"
                      >
                        <span
                          style={{ backgroundColor: swatch.hex }}
                          className={`w-7 h-7 rounded-full border-2 border-[#1E293B] flex items-center justify-center transition-transform ${
                            selected
                              ? 'scale-110 ring-2 ring-[#1E293B] ring-offset-1'
                              : 'hover:scale-105'
                          }`}
                        >
                          {selected && (
                            <Check className="w-3.5 h-3.5 text-[#1E293B]" strokeWidth={3.2} />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit + Dismiss */}
              <div className="pt-1 space-y-2">
                <button
                  type="submit"
                  className="w-full comic-btn bg-[#34D399] hover:bg-emerald-400 text-[#1E293B] py-3 text-sm font-black"
                >
                  <Sparkles className="w-4 h-4" strokeWidth={2.8} />
                  <span>Cetak KTM &amp; Lanjutkan Aksi!</span>
                </button>
                <button
                  type="button"
                  onClick={closeOnboarding}
                  className="w-full min-h-[44px] py-2 text-xs font-extrabold text-slate-500 hover:text-[#1E293B] transition-colors inline-flex items-center justify-center"
                >
                  Nanti dulu, lihat-lihat kampus aja
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
