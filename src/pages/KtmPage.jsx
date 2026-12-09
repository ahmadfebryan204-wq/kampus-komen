import React, { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import { motion } from 'framer-motion';
import {
  Download,
  Pencil,
  IdCard,
  Sparkles,
  Check,
  Palette,
  Flame,
  StickyNote,
  Award,
  ArrowRight,
  GraduationCap,
  ShieldCheck,
  Loader2,
  X,
} from 'lucide-react';
import {
  FACULTIES,
  AVATAR_STYLES,
  AVATAR_BG_PALETTE,
  getStudentRank,
} from '../services/dataService';
import { useCampus } from '../context/CampusContext';
import AvatarIllustration from '../components/AvatarIllustration';

const RANK_LADDER = [
  {
    level: 1,
    label: 'Maba Nyasar',
    emoji: '🌱',
    requirement: 'Daftar KTM Digital',
  },
  {
    level: 2,
    label: 'Penyelamat Presentasi',
    emoji: '⚡',
    requirement: 'Vote 1x di Episode 1',
  },
  {
    level: 3,
    label: 'Aktivis Kampus Elite',
    emoji: '👑',
    requirement: 'Vote + Tulis Mading',
  },
];

function BarcodeStripes({ seed = '2026-KK-0000' }) {
  const weights = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 3, 1, 2, 1];
  const shift = seed
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  return (
    <div
      aria-hidden="true"
      className="flex items-stretch gap-[2px] h-7 px-2 py-1 bg-white border-[1.5px] border-[#1E293B] rounded-md"
    >
      {weights.map((w, idx) => {
        const barWidth = weights[(idx + shift) % weights.length];
        return (
          <span
            key={idx}
            style={{ width: `${barWidth * 1.6}px` }}
            className="bg-[#1E293B] rounded-[0.5px]"
          />
        );
      })}
    </div>
  );
}

export default function KtmPage() {
  const {
    userKtm,
    userVotes,
    activeEpisode,
    saveUserKtm,
    openOnboarding,
    setActiveTab,
    showToast,
  } = useCampus();

  const ktmCardRef = useRef(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Quick inline registration / edit form state
  const [formUsername, setFormUsername] = useState('');
  const [formFacultyId, setFormFacultyId] = useState(FACULTIES[0].id);
  const [formAvatarId, setFormAvatarId] = useState(AVATAR_STYLES[0].id);
  const [formAvatarBg, setFormAvatarBg] = useState(AVATAR_BG_PALETTE[1].hex);
  const [formError, setFormError] = useState('');

  const startEditing = () => {
    if (!userKtm) return;
    setFormUsername(userKtm.username.replace(/^@+/, ''));
    setFormFacultyId(userKtm.facultyId);
    setFormAvatarId(userKtm.avatarId);
    setFormAvatarBg(userKtm.avatarBg || AVATAR_BG_PALETTE[1].hex);
    setFormError('');
    setIsEditing(true);
  };

  const handleSaveForm = (e) => {
    e.preventDefault();
    const cleaned = formUsername.trim().replace(/^@+/, '');
    if (cleaned.length < 2) {
      setFormError('Masukkan username sosmed (TikTok / YouTube) atau panggilan minimal 2 karakter!');
      return;
    }
    const ok = saveUserKtm({
      username: cleaned,
      facultyId: formFacultyId,
      avatarId: formAvatarId,
      avatarBg: formAvatarBg,
    });
    if (ok) {
      setIsEditing(false);
      setFormError('');
    }
  };

  const handleDownloadPng = async () => {
    if (!ktmCardRef.current || !userKtm || isExporting) return;
    setIsExporting(true);
    try {
      const canvas = await html2canvas(ktmCardRef.current, {
        scale: 2,
        backgroundColor: '#FFFDF5',
        useCORS: true,
        logging: false,
      });
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `KTM-KampusKomen-${userKtm.nim}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Gambar KTM (PNG) berhasil disimpan! Siap pamer ke Story!', 'success');
    } catch (err) {
      console.error('[KtmPage] html2canvas export failed:', err);
      showToast('Gagal menyimpan gambar KTM. Coba ulangi sebentar ya!', 'warning');
    } finally {
      setIsExporting(false);
    }
  };

  // UNREGISTERED VIEW: Super-fast (<10s) Inline Creator + Modal Trigger
  if (!userKtm) {
    const previewFac =
      FACULTIES.find((f) => f.id === formFacultyId) || FACULTIES[0];
    const previewHandle = formUsername.trim()
      ? `@${formUsername.trim().replace(/^@+/, '').replace(/\s+/g, '_')}`
      : '@dina.skripsi';

    return (
      <div className="space-y-4">
        {/* Intro Banner */}
        <section className="comic-card p-4 sm:p-5 bg-gradient-to-br from-[#FEF9C3] via-[#FFFDF5] to-[#E0F2FE]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1">
              <span className="comic-badge bg-[#FACC15] text-[#1E293B]">
                <IdCard className="w-3.5 h-3.5" strokeWidth={2.6} />
                STEP 3 • IDENTITAS WARGA KAMPUS
              </span>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1E293B] leading-tight">
                Buat Kartu KTM Digital (&lt; 10 Detik)
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-slate-600">
                Tanpa email &amp; tanpa password! Pilih kubu fakultasmu, cetak NIM resmi{' '}
                <span className="font-mono font-bold text-[#1E293B]">2026-KK-XXXX</span>, lalu simpan PNG buat pamer di TikTok, YouTube, atau IG Story.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                openOnboarding('Daftar kilat lewat pop-up dan langsung cetak KTM Digitalmu!')
              }
              className="comic-btn bg-[#38BDF8] hover:bg-sky-400 text-[#1E293B] px-4 py-2.5 text-xs sm:text-sm shrink-0"
            >
              <Sparkles className="w-4 h-4" strokeWidth={2.6} />
              <span>Buka Pop-Up Kilat</span>
            </button>
          </div>
        </section>

        {/* Live Preview + Inline Fast Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Live KTM Card Preview */}
          <div className="lg:col-span-5 comic-card p-4 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wide text-slate-500">
                Preview Kartu KTM Kamu
              </span>
              <span className="font-mono text-[11px] font-bold bg-[#1E293B] text-[#FACC15] px-2 py-0.5 rounded-md">
                2026-KK-XXXX
              </span>
            </div>

            <div className="rounded-2xl border-[2.5px] border-[#1E293B] overflow-hidden shadow-[4px_4px_0px_#1E293B] bg-[#FFFDF5]">
              <div className="bg-[#1E293B] text-white px-3.5 py-2 flex items-center justify-between gap-2">
                <span className="font-display font-bold text-[10.5px] tracking-wide text-[#FACC15] truncate">
                  KARTU TANDA MAHASISWA — KAMPUS KOMEN
                </span>
                <GraduationCap className="w-4 h-4 text-[#38BDF8] shrink-0" />
              </div>
              <div className="p-3.5 flex items-center gap-3">
                <div className="w-20 h-20 rounded-2xl border-[2.5px] border-[#1E293B] overflow-hidden shrink-0 shadow-[2px_2px_0px_#1E293B]">
                  <AvatarIllustration
                    avatarId={formAvatarId}
                    bgColor={formAvatarBg}
                    rounded="14"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-display font-bold text-lg text-[#1E293B] truncate">
                    {previewHandle}
                  </p>
                  <span
                    style={{
                      backgroundColor: previewFac.color,
                      color: previewFac.badgeText,
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-0.5 rounded-full border-[1.5px] border-[#1E293B]"
                  >
                    <span>{previewFac.icon}</span>
                    <span>{previewFac.name}</span>
                  </span>
                  <div className="pt-0.5">
                    <span className="inline-flex items-center gap-1 bg-[#FACC15] text-[#1E293B] text-[10.5px] font-black px-2 py-0.5 rounded-md border border-[#1E293B]">
                      🌱 Pangkat: Maba Nyasar
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Fast Registration Form */}
          <form
            onSubmit={handleSaveForm}
            className="lg:col-span-7 comic-card p-4 sm:p-5 bg-white space-y-4"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="ktm-inline-username"
                className="block text-xs font-black uppercase tracking-wide text-[#1E293B]"
              >
                1. Username TikTok / YouTube / Panggilan
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3.5 font-display font-bold text-base text-slate-500">
                  @
                </span>
                <input
                  id="ktm-inline-username"
                  type="text"
                  maxLength={24}
                  autoComplete="off"
                  placeholder="dina.skripsi"
                  value={formUsername}
                  onChange={(e) => {
                    setFormUsername(e.target.value);
                    if (formError) setFormError('');
                  }}
                  className="comic-input pl-8 pr-3.5 py-2.5 text-sm font-bold"
                />
              </div>
              {formError && (
                <p className="text-xs font-extrabold text-[#E11D48]">
                  {formError}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-black uppercase tracking-wide text-[#1E293B]">
                2. Pilih Fakultas / Kubu (6 Fakultas)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {FACULTIES.map((fac) => {
                  const active = fac.id === formFacultyId;
                  return (
                    <button
                      key={fac.id}
                      type="button"
                      onClick={() => setFormFacultyId(fac.id)}
                      style={{
                        backgroundColor: active ? fac.lightBg : '#FFFFFF',
                      }}
                      className={`relative flex items-center gap-2 px-2.5 py-2 rounded-xl border-2 text-left transition-all min-h-[46px] ${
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
                      <span className="text-[11px] font-extrabold text-[#1E293B] leading-tight pr-2">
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

            <div className="space-y-1.5">
              <span className="block text-xs font-black uppercase tracking-wide text-[#1E293B]">
                3. Pilih Karakter Avatar (6 Gaya)
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {AVATAR_STYLES.map((av) => {
                  const active = av.id === formAvatarId;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setFormAvatarId(av.id)}
                      className={`flex flex-col items-center gap-1 p-1.5 rounded-xl border-2 transition-all ${
                        active
                          ? 'bg-[#FEF9C3] border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B]'
                          : 'bg-white border-slate-300 hover:border-[#1E293B]'
                      }`}
                    >
                      <div className="w-11 h-11 rounded-lg border border-[#1E293B] overflow-hidden">
                        <AvatarIllustration
                          avatarId={av.id}
                          bgColor={formAvatarBg}
                          rounded="10"
                        />
                      </div>
                      <span className="text-[10px] font-extrabold text-[#1E293B] text-center leading-tight">
                        {av.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-[#FFFDF5] border-2 border-[#1E293B] rounded-xl px-3 py-2 space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-[#1E293B]">
                <Palette className="w-4 h-4" />
                Warna Latar Avatar
              </span>
              <div className="flex flex-wrap items-center gap-1">
                {AVATAR_BG_PALETTE.map((swatch) => {
                  const selected = formAvatarBg === swatch.hex;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      aria-label={`Warna ${swatch.label}`}
                      onClick={() => setFormAvatarBg(swatch.hex)}
                      className="w-11 h-11 rounded-xl flex items-center justify-center"
                    >
                      <span
                        style={{ backgroundColor: swatch.hex }}
                        className={`w-7 h-7 rounded-full border-2 border-[#1E293B] flex items-center justify-center ${
                          selected
                            ? 'scale-110 ring-2 ring-[#1E293B] ring-offset-1'
                            : ''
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

            <button
              type="submit"
              className="w-full comic-btn bg-[#34D399] hover:bg-emerald-400 text-[#1E293B] py-3 text-sm font-black"
            >
              <Sparkles className="w-4 h-4" strokeWidth={2.8} />
              <span>Cetak Kartu KTM Digital Sekarang!</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // REGISTERED VIEW: Full Aesthetic Digital KTM + html2canvas PNG + Vote History + Rank Progress
  const faculty =
    FACULTIES.find((f) => f.id === userKtm.facultyId) || FACULTIES[0];
  const rank = getStudentRank(userKtm);
  const ep1Vote = userVotes['ep-1'];
  const currentEpVote = userVotes[activeEpisode.id];

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <section className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <span className="comic-badge bg-[#34D399] text-[#1E293B] mb-1">
            <ShieldCheck className="w-3.5 h-3.5" strokeWidth={2.6} />
            WARGA RESMI KAMPUS KOMEN
          </span>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1E293B] leading-tight">
            Kartu KTM Digital Saya
          </h1>
        </div>
        <div className="text-xs font-extrabold text-slate-600">
          Tersimpan otomatis di perangkatmu • Siap dipakai di Episode 2!
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT COLUMN: Exportable Virtual KTM Card + Action Buttons */}
        <div className="lg:col-span-7 space-y-3">
          {/* Capture wrapper for html2canvas (clean solid styles, no backdrop-blur) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-2 sm:p-3 rounded-3xl bg-[#FEF9C3] border-[2.5px] border-[#1E293B] shadow-[4px_4px_0px_#1E293B]"
          >
            <div
              ref={ktmCardRef}
              className="rounded-2xl border-[3px] border-[#1E293B] bg-[#FFFDF5] overflow-hidden"
            >
              {/* KTM Official Header Band */}
              <div className="bg-[#1E293B] text-white px-4 py-3 flex items-center justify-between gap-2 border-b-[2.5px] border-[#1E293B]">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#FACC15] border-2 border-white flex items-center justify-center shrink-0">
                    <GraduationCap
                      className="w-5 h-5 text-[#1E293B]"
                      strokeWidth={2.6}
                    />
                  </div>
                  <div className="min-w-0 leading-tight">
                    <p className="font-display font-bold text-[11px] sm:text-xs tracking-wide text-[#FACC15] leading-snug">
                      KARTU TANDA MAHASISWA — KAMPUS KOMEN
                    </p>
                    <p className="text-[9.5px] font-bold text-slate-300 uppercase tracking-wider">
                      Kartu Identitas Resmi Serial Interaktif
                    </p>
                  </div>
                </div>
                <span className="bg-[#38BDF8] text-[#1E293B] font-display font-bold text-[10px] px-2 py-0.5 rounded-full border border-white shrink-0">
                  2026
                </span>
              </div>

              {/* Faculty Accent Ribbon */}
              <div
                style={{ backgroundColor: faculty.color }}
                className="h-2 w-full border-b-2 border-[#1E293B]"
              />

              {/* KTM Main Body */}
              <div className="p-4 sm:p-5 space-y-4 bg-[#FFFDF5]">
                <div className="flex items-start gap-3.5 sm:gap-4">
                  {/* Avatar Frame with explicit pixel dims for crisp html2canvas */}
                  <div className="flex flex-col items-center gap-1.5 shrink-0">
                    <div
                      style={{ backgroundColor: userKtm.avatarBg || '#38BDF8' }}
                      className="w-[88px] h-[88px] sm:w-[96px] sm:h-[96px] rounded-2xl border-[2.5px] border-[#1E293B] shadow-[3px_3px_0px_#1E293B] overflow-hidden flex items-center justify-center"
                    >
                      <AvatarIllustration
                        avatarId={userKtm.avatarId}
                        bgColor={userKtm.avatarBg || '#38BDF8'}
                        width={96}
                        height={96}
                        className="w-full h-full"
                        rounded="14"
                      />
                    </div>
                    <span className="font-mono text-[9.5px] font-bold text-slate-500">
                      AKTIF • {userKtm.joinedAt}
                    </span>
                  </div>

                  {/* Student Identity Details */}
                  <div className="min-w-0 flex-1 space-y-2">
                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-wider text-slate-500">
                        Nomor Induk Mahasiswa (NIM)
                      </span>
                      <p className="font-mono font-bold text-base sm:text-lg text-[#1E293B] tracking-tight">
                        {userKtm.nim}
                      </p>
                    </div>

                    <div>
                      <span className="block text-[10px] font-black uppercase tracking-wider text-slate-500">
                        Username Warga Kampus
                      </span>
                      <p className="font-display font-bold text-xl sm:text-2xl text-[#1E293B] truncate leading-tight">
                        {userKtm.username}
                      </p>
                    </div>

                    {/* Faculty Colored Badge */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span
                        style={{
                          backgroundColor: faculty.color,
                          color: faculty.badgeText,
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-black px-2.5 py-1 rounded-full border-2 border-[#1E293B]"
                      >
                        <span>{faculty.icon}</span>
                        <span>Fakultas {faculty.name}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Pangkat Kontribusi + Episode 1 Badge Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t-2 border-dashed border-slate-300">
                  <div
                    style={{ backgroundColor: rank.bgHex }}
                    className="p-2.5 rounded-xl border-2 border-[#1E293B] flex items-center gap-2"
                  >
                    <span className="text-xl leading-none">{rank.emoji}</span>
                    <div className="min-w-0">
                      <span className="block text-[9.5px] font-black uppercase text-[#1E293B]/75">
                        Pangkat Kontribusi
                      </span>
                      <p className="font-display font-bold text-sm text-[#1E293B] leading-tight">
                        {rank.label}
                      </p>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-white border-2 border-[#1E293B] flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="block text-[9.5px] font-black uppercase text-slate-500">
                        Motto Kubu
                      </span>
                      <p className="text-[11px] font-extrabold text-[#1E293B] truncate">
                        {faculty.motto}
                      </p>
                    </div>
                    <BarcodeStripes seed={userKtm.nim} />
                  </div>
                </div>

                {/* Card Footer Micro-Strip */}
                <div className="flex items-center justify-between text-[10px] font-extrabold text-slate-500 pt-1">
                  <span>kampuskomen.id • Episode {activeEpisode.number}</span>
                  <span>
                    {userKtm.votesCount || 0} Vote • {userKtm.postsCount || 0} Mading
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Action Buttons: Download PNG (html2canvas) + Edit Profil */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={isExporting}
              className="comic-btn bg-[#FACC15] hover:bg-yellow-400 text-[#1E293B] py-3 px-4 text-xs sm:text-sm font-black disabled:opacity-70"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" strokeWidth={2.8} />
                  <span>Memproses PNG...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" strokeWidth={2.8} />
                  <span>Simpan Gambar KTM (PNG)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={isEditing ? () => setIsEditing(false) : startEditing}
              className="comic-btn bg-white hover:bg-slate-100 text-[#1E293B] py-3 px-4 text-xs sm:text-sm font-black"
            >
              {isEditing ? (
                <>
                  <X className="w-4 h-4" strokeWidth={2.8} />
                  <span>Batal Edit Profil</span>
                </>
              ) : (
                <>
                  <Pencil className="w-4 h-4" strokeWidth={2.6} />
                  <span>Edit Profil</span>
                </>
              )}
            </button>
          </div>

          {/* Inline Edit Profile Drawer */}
          {isEditing && (
            <motion.form
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleSaveForm}
              className="comic-card p-4 bg-white space-y-3.5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-[#1E293B]">
                  Edit Profil KTM (NIM {userKtm.nim} tetap sama)
                </h2>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="min-h-[44px] px-3 inline-flex items-center text-xs font-bold text-slate-500 hover:text-[#1E293B]"
                >
                  Tutup
                </button>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="edit-ktm-username"
                  className="block text-xs font-black uppercase text-[#1E293B]"
                >
                  Username TikTok / YouTube / Panggilan
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 font-display font-bold text-slate-500">
                    @
                  </span>
                  <input
                    id="edit-ktm-username"
                    type="text"
                    maxLength={24}
                    value={formUsername}
                    onChange={(e) => {
                      setFormUsername(e.target.value);
                      if (formError) setFormError('');
                    }}
                    className="comic-input pl-8 pr-3 py-2 text-sm font-bold"
                  />
                </div>
                {formError && (
                  <p className="text-xs font-extrabold text-[#E11D48]">
                    {formError}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <span className="block text-xs font-black uppercase text-[#1E293B]">
                  Fakultas / Kubu
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {FACULTIES.map((fac) => {
                    const active = fac.id === formFacultyId;
                    return (
                      <button
                        key={fac.id}
                        type="button"
                        onClick={() => setFormFacultyId(fac.id)}
                        style={{
                          backgroundColor: active ? fac.lightBg : '#FFFFFF',
                        }}
                        className={`flex items-center gap-1.5 px-2.5 py-2 rounded-xl border-2 text-left text-[11px] font-extrabold min-h-[44px] ${
                          active
                            ? 'border-[#1E293B] shadow-[2px_2px_0px_#1E293B]'
                            : 'border-slate-300'
                        }`}
                      >
                        <span>{fac.icon}</span>
                        <span className="truncate">{fac.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <span className="block text-xs font-black uppercase text-[#1E293B]">
                  Karakter Avatar &amp; Warna
                </span>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {AVATAR_STYLES.map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setFormAvatarId(av.id)}
                      className={`flex flex-col items-center p-1.5 rounded-xl border-2 ${
                        formAvatarId === av.id
                          ? 'bg-[#FEF9C3] border-[#1E293B] shadow-[2px_2px_0px_#1E293B]'
                          : 'bg-white border-slate-300'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-lg border border-[#1E293B] overflow-hidden">
                        <AvatarIllustration
                          avatarId={av.id}
                          bgColor={formAvatarBg}
                          rounded="8"
                        />
                      </div>
                      <span className="text-[9.5px] font-bold mt-1 leading-tight">
                        {av.label}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1 pt-2">
                  {AVATAR_BG_PALETTE.map((swatch) => (
                    <button
                      key={swatch.id}
                      type="button"
                      aria-label={`Warna ${swatch.label}`}
                      onClick={() => setFormAvatarBg(swatch.hex)}
                      className="w-11 h-11 rounded-xl flex items-center justify-center"
                    >
                      <span
                        style={{ backgroundColor: swatch.hex }}
                        className={`w-7 h-7 rounded-full border-2 border-[#1E293B] flex items-center justify-center ${
                          formAvatarBg === swatch.hex
                            ? 'ring-2 ring-[#1E293B] ring-offset-1 scale-110'
                            : ''
                        }`}
                      >
                        {formAvatarBg === swatch.hex && (
                          <Check className="w-3.5 h-3.5 text-[#1E293B]" strokeWidth={3} />
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full comic-btn bg-[#34D399] hover:bg-emerald-400 text-[#1E293B] py-2.5 text-sm font-black"
              >
                Simpan Perubahan Profil
              </button>
            </motion.form>
          )}
        </div>

        {/* RIGHT COLUMN: Episode 1 Vote History + Rank Contribution Ladder */}
        <div className="lg:col-span-5 space-y-4">
          {/* Riwayat Pilihan Voting Episode 1 */}
          <section className="comic-card p-4 bg-white space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#FB7185] border-2 border-[#1E293B] flex items-center justify-center text-white shrink-0">
                <Flame className="w-5 h-5" strokeWidth={2.5} />
              </div>
              <div>
                <h2 className="font-display font-bold text-base text-[#1E293B] leading-tight">
                  Riwayat Pilihan Voting Episode 1
                </h2>
                <p className="text-[11px] font-bold text-slate-500">
                  Jejak kontribusimu menentukan alur Video Episode 2
                </p>
              </div>
            </div>

            {ep1Vote || currentEpVote ? (
              <div className="p-3.5 rounded-2xl bg-[#ECFDF5] border-2 border-[#1E293B] shadow-[2.5px_2.5px_0px_#1E293B] space-y-1.5">
                <span className="inline-flex items-center gap-1 bg-[#34D399] text-[#1E293B] text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-[#1E293B]">
                  <Check className="w-3 h-3" strokeWidth={3.2} />
                  Suara Resmi Tercatat
                </span>
                <p className="font-display font-bold text-sm sm:text-base text-[#1E293B] leading-snug">
                  Kamu memilih: {(ep1Vote || currentEpVote).code}
                </p>
                <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                  &ldquo;{(ep1Vote || currentEpVote).title}&rdquo;
                </p>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-[#FFF1F2] border-2 border-[#1E293B] space-y-2.5">
                <p className="text-xs font-bold text-[#1E293B] leading-relaxed">
                  Kamu belum menentukan pilihan di Krisis Proyektor Episode 1! Raka masih nunggu suaramu di GKB Lt. 2.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('mission')}
                  className="w-full comic-btn bg-[#FACC15] hover:bg-yellow-400 text-[#1E293B] py-2.5 text-xs font-black"
                >
                  <span>Vote Solusi Episode 1 Sekarang</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2.8} />
                </button>
              </div>
            )}
          </section>

          {/* Pangkat Kontribusi Ladder */}
          <section className="comic-card p-4 bg-white space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#2563EB]" strokeWidth={2.6} />
                <h2 className="font-display font-bold text-base text-[#1E293B]">
                  Jenjang Pangkat Kontribusi
                </h2>
              </div>
              <span className="font-display font-bold text-xs bg-[#1E293B] text-[#FACC15] px-2 py-0.5 rounded-full">
                LV. {rank.level}/3
              </span>
            </div>

            {/* Progress Bar */}
            <div className="h-3.5 w-full rounded-full bg-slate-100 border-2 border-[#1E293B] overflow-hidden">
              <div
                style={{ width: `${rank.progress}%` }}
                className="h-full bg-[#34D399] bg-striped-bar transition-all duration-500"
              />
            </div>

            <p className="text-xs font-bold text-slate-600">{rank.hint}</p>

            {/* 3 Stages */}
            <div className="space-y-2">
              {RANK_LADDER.map((tier) => {
                const unlocked = rank.level >= tier.level;
                const current = rank.level === tier.level;
                return (
                  <div
                    key={tier.level}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border-2 ${
                      current
                        ? 'bg-[#FEF9C3] border-[#1E293B] shadow-[2px_2px_0px_#1E293B]'
                        : unlocked
                        ? 'bg-[#ECFDF5] border-[#1E293B]'
                        : 'bg-slate-50 border-slate-200 opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-lg">{tier.emoji}</span>
                      <div className="min-w-0">
                        <p className="text-xs font-black text-[#1E293B] truncate">
                          {tier.label}
                        </p>
                        <p className="text-[10.5px] font-bold text-slate-500">
                          {tier.requirement}
                        </p>
                      </div>
                    </div>
                    {unlocked && (
                      <span className="w-5 h-5 rounded-full bg-[#34D399] border border-[#1E293B] flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3 text-[#1E293B]" strokeWidth={3.2} />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {rank.level === 2 && (
              <button
                type="button"
                onClick={() => setActiveTab('mading')}
                className="w-full comic-btn bg-[#38BDF8] hover:bg-sky-400 text-[#1E293B] py-2.5 text-xs font-black"
              >
                <StickyNote className="w-4 h-4" strokeWidth={2.6} />
                <span>Tulis 1 Pesan di Mading → Naik Pangkat!</span>
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
