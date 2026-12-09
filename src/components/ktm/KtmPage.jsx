import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  IdCard,
  Copy,
  Check,
  Share2,
  Download,
  Pencil,
  Sparkles,
  Vote,
  MessageSquareText,
  Trophy,
  Flame,
  ArrowRight,
  Zap,
} from 'lucide-react';
import {
  CAMPUS_FACULTIES,
  STUDENT_AVATARS,
  AVATAR_BG_COLORS,
  getContributionRank,
} from '../../data/mockData';
import { useCampusStore } from '../../store/useCampusStore';
import {
  downloadKtmCardPng,
  shareOrDownloadStoryPng,
} from '../../utils/exportKtmImage';
import KtmCardView from './KtmCardView';
import StudentAvatarSvg from './StudentAvatarSvg';
import FacultyWarLeaderboard from '../leaderboard/FacultyWarLeaderboard';

export default function KtmPage() {
  const studentProfile = useCampusStore((s) => s.studentProfile);
  const registerStudent = useCampusStore((s) => s.registerStudent);
  const openOnboarding = useCampusStore((s) => s.openOnboarding);
  const setActiveTab = useCampusStore((s) => s.setActiveTab);
  const showToast = useCampusStore((s) => s.showToast);
  const episodes = useCampusStore((s) => s.episodes);
  const activeEpisodeId = useCampusStore((s) => s.activeEpisodeId);

  const [isEditing, setIsEditing] = useState(false);
  const [storyMode, setStoryMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const [username, setUsername] = useState(
    studentProfile?.username?.replace(/^@/, '') || ''
  );
  const [majorId, setMajorId] = useState(studentProfile?.majorId || 'teknik');
  const [avatarId, setAvatarId] = useState(
    studentProfile?.avatarId || 'skripsi'
  );
  const [avatarBg, setAvatarBg] = useState(
    studentProfile?.avatarBg || '#FEF08A'
  );

  const activeEpisode =
    episodes.find((ep) => ep.id === activeEpisodeId) || episodes[0];

  const rank = getContributionRank(studentProfile);

  const openEditMode = () => {
    if (studentProfile) {
      setUsername(studentProfile.username.replace(/^@/, ''));
      setMajorId(studentProfile.majorId);
      setAvatarId(studentProfile.avatarId);
      setAvatarBg(studentProfile.avatarBg || '#FEF08A');
    }
    setIsEditing(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    const ok = registerStudent({
      username,
      majorId,
      avatarId,
      avatarBg,
    });
    if (ok) {
      setIsEditing(false);
    }
  };

  const handleCopyNim = async () => {
    if (!studentProfile?.nim) return;
    try {
      await navigator.clipboard.writeText(studentProfile.nim);
      setCopied(true);
      showToast(`NIM ${studentProfile.nim} disalin ke clipboard!`, 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(`NIM kamu: ${studentProfile.nim}`, 'info');
    }
  };

  const handleDownloadKtm = async () => {
    if (!studentProfile || isExporting) return;
    setIsExporting(true);
    try {
      const ok = await downloadKtmCardPng(studentProfile);
      if (ok) {
        showToast('Gambar Kartu KTM (PNG) berhasil diunduh!', 'success');
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareStory = async () => {
    if (!studentProfile || isExporting) return;
    setIsExporting(true);
    try {
      const res = await shareOrDownloadStoryPng(
        studentProfile,
        activeEpisode?.badge
      );
      if (res.mode === 'shared') {
        showToast('KTM berhasil dibagikan ke Story!', 'success');
      } else if (res.mode === 'downloaded') {
        showToast(
          'Poster Story 9:16 (PNG) terunduh! Siap di-upload ke TikTok/IG Story.',
          'success'
        );
      }
    } finally {
      setIsExporting(false);
    }
  };

  // === STORY 9:16 PREVIEW & SHARE VIEW ===
  if (storyMode && studentProfile) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto py-2 space-y-4 text-center"
      >
        <div className="space-y-1">
          <span className="comic-badge bg-yellow-300 text-slate-900">
            <Share2 className="w-3.5 h-3.5" />
            Mode Poster Story TikTok / IG
          </span>
          <p className="text-xs font-bold text-slate-600">
            Screenshot kartu di bawah ini atau klik tombol unduh poster Story 9:16!
          </p>
        </div>

        <div className="p-5 rounded-3xl bg-gradient-to-b from-blue-600 via-indigo-700 to-slate-900 border-[3px] border-slate-900 shadow-comic-lg space-y-4">
          <div className="text-white space-y-1">
            <span className="inline-block bg-yellow-300 text-slate-900 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-slate-900">
              Follow = Jadi Mahasiswa
            </span>
            <p className="font-display font-bold text-xl text-white">
              RESMI JADI WARGA KAMPUS KOMEN! 🎓
            </p>
          </div>

          <KtmCardView profile={studentProfile} />

          <div className="bg-yellow-300 text-slate-900 rounded-2xl p-2.5 border-2 border-slate-900">
            <p className="text-[10px] font-black uppercase text-red-700">
              {activeEpisode?.badge}
            </p>
            <p className="text-xs font-extrabold">
              Cek kubu fakultasku & ikut voting di link bio TikTok!
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 justify-center">
          <button
            type="button"
            disabled={isExporting}
            onClick={handleShareStory}
            className="flex-1 comic-btn bg-yellow-300 hover:bg-yellow-400 text-slate-900 px-4 py-3 text-xs sm:text-sm"
          >
            <Download className="w-4 h-4" strokeWidth={2.6} />
            <span>Simpan / Share Poster 9:16</span>
          </button>
          <button
            type="button"
            onClick={() => setStoryMode(false)}
            className="comic-btn bg-white hover:bg-slate-100 text-slate-900 px-4 py-3 text-xs sm:text-sm"
          >
            Kembali
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="space-y-6">
      {/* === REGISTERED CITIZEN VIEW === */}
      {studentProfile && !isEditing ? (
        <>
          <section className="text-center space-y-1.5">
            <span className="comic-badge bg-emerald-300 text-slate-900">
              <Sparkles className="w-3.5 h-3.5" />
              Identitas Warga Tersimpan Otomatis
            </span>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
              Kartu KTM Digital Milikmu
            </h1>
            <p className="text-xs sm:text-sm font-medium text-slate-600 max-w-md mx-auto">
              NIM & gelarmu tersimpan di perangkat ini—tidak perlu daftar ulang saat lanjut ke Episode 2!
            </p>
          </section>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <KtmCardView profile={studentProfile} />
          </motion.div>

          {/* Primary Export & Share Buttons */}
          <div className="max-w-md mx-auto space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isExporting}
                onClick={handleDownloadKtm}
                className="comic-btn bg-campus-blue hover:bg-blue-700 text-white py-3 px-3 text-xs sm:text-sm"
              >
                <Download className="w-4 h-4" strokeWidth={2.6} />
                <span>Download KTM</span>
              </button>
              <button
                type="button"
                onClick={() => setStoryMode(true)}
                className="comic-btn bg-yellow-300 hover:bg-yellow-400 text-slate-900 py-3 px-3 text-xs sm:text-sm"
              >
                <Share2 className="w-4 h-4" strokeWidth={2.6} />
                <span>Bagikan ke Story</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopyNim}
                className="comic-btn bg-white hover:bg-slate-100 text-slate-900 py-2.5 px-3 text-xs sm:text-sm"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-600" strokeWidth={2.6} />
                ) : (
                  <Copy className="w-4 h-4" strokeWidth={2.5} />
                )}
                <span>Salin NIM</span>
              </button>
              <button
                type="button"
                onClick={openEditMode}
                className="comic-btn bg-white hover:bg-slate-100 text-slate-900 py-2.5 px-3 text-xs sm:text-sm"
              >
                <Pencil className="w-4 h-4" strokeWidth={2.5} />
                <span>Edit KTM</span>
              </button>
            </div>
          </div>

          {/* Contribution Rank Progression Card */}
          <section className="max-w-md mx-auto comic-card bg-white p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-black uppercase text-slate-400">
                  Level Gelar Kontribusi
                </span>
                <h2 className="font-display font-bold text-lg text-slate-900">
                  {rank.emoji} {rank.title}
                </h2>
              </div>
              <span className="font-mono text-xs font-black bg-slate-900 text-yellow-300 px-2.5 py-1 rounded-lg">
                {rank.totalActions} Aksi
              </span>
            </div>

            <div className="w-full h-3.5 bg-slate-100 rounded-full border-2 border-slate-900 overflow-hidden p-0.5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${rank.progress}%` }}
                className="h-full rounded-full bg-emerald-400"
              />
            </div>

            <p className="text-xs font-bold text-slate-600">{rank.nextLabel}</p>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div className="p-3 rounded-xl bg-blue-50 border-2 border-slate-900 text-center">
                <Vote className="w-4 h-4 text-campus-blue mx-auto mb-0.5" strokeWidth={2.5} />
                <p className="font-display font-bold text-xl text-slate-900">
                  {studentProfile.votesCount || 0}
                </p>
                <p className="text-[11px] font-extrabold text-slate-600">
                  Misi Dibantu
                </p>
              </div>
              <div className="p-3 rounded-xl bg-amber-50 border-2 border-slate-900 text-center">
                <MessageSquareText className="w-4 h-4 text-amber-600 mx-auto mb-0.5" strokeWidth={2.5} />
                <p className="font-display font-bold text-xl text-slate-900">
                  {studentProfile.postsCount || 0}
                </p>
                <p className="text-[11px] font-extrabold text-slate-600">
                  Ide Mading
                </p>
              </div>
            </div>

            {rank.level === 1 && (
              <button
                type="button"
                onClick={() => setActiveTab('misi')}
                className="w-full comic-btn bg-emerald-300 hover:bg-emerald-400 text-slate-900 py-2.5 px-4 text-xs sm:text-sm"
              >
                <Flame className="w-4 h-4 text-red-600" strokeWidth={2.6} />
                <span>Bantu Misi Sekarang → Naik Jadi Pahlawan Kampus!</span>
              </button>
            )}
          </section>
        </>
      ) : (
        /* === INLINE FAST ONBOARDING / EDIT KTM VIEW === */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 comic-card bg-white p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="comic-badge bg-yellow-300 text-slate-900">
                <Zap className="w-3.5 h-3.5 fill-current" />
                Onboarding Kilat &lt; 10 Detik
              </span>
              {!studentProfile && (
                <button
                  type="button"
                  onClick={() =>
                    openOnboarding('Daftar kilat lewat popup tanpa verifikasi email!')
                  }
                  className="text-xs font-extrabold text-campus-blue hover:underline"
                >
                  Buka Mode Popup Cepat
                </button>
              )}
            </div>

            <div>
              <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
                {studentProfile
                  ? 'Edit Identitas & KTM Kamu'
                  : 'Ambil Kartu KTM Digital Gratis!'}
              </h1>
              <p className="text-xs sm:text-sm font-medium text-slate-600 mt-1">
                Tanpa email & tanpa password! Cukup masukkan username TikTok, pilih
                kubu fakultas, dan pilih karakter avatarmu.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-black uppercase text-slate-800 mb-1.5">
                  Username / Nama Panggilan TikTok *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 font-extrabold text-slate-400 text-sm">
                    @
                  </span>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="dina.skripsi"
                    className="comic-input pl-8 text-base font-bold"
                    maxLength={28}
                  />
                </div>
              </div>

              {/* 6 Fakultas / Kubu */}
              <div>
                <label className="block text-xs font-black uppercase text-slate-800 mb-1.5">
                  Pilih Fakultas / Kubu
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {CAMPUS_FACULTIES.map((fac) => {
                    const selected = majorId === fac.id;
                    return (
                      <button
                        key={fac.id}
                        type="button"
                        onClick={() => setMajorId(fac.id)}
                        className={`text-left p-2.5 rounded-xl border-2 border-slate-900 flex items-center gap-2 transition-all ${
                          selected
                            ? 'bg-yellow-200 shadow-[2px_2px_0px_0px_#0F172A] -translate-y-0.5'
                            : 'bg-white hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className="w-8 h-8 rounded-lg border border-slate-900 flex items-center justify-center text-base shrink-0 text-white"
                          style={{ backgroundColor: fac.color }}
                        >
                          {fac.icon}
                        </span>
                        <span className="text-xs font-extrabold text-slate-900 leading-tight">
                          {fac.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 6 Karakter Avatar SVG + Warna Latar */}
              <div className="space-y-2.5">
                <label className="block text-xs font-black uppercase text-slate-800">
                  Pilih Karakter Avatar & Warna Latar
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {STUDENT_AVATARS.map((av) => {
                    const selected = avatarId === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => {
                          setAvatarId(av.id);
                          setAvatarBg(av.defaultBg);
                        }}
                        className={`p-1.5 rounded-xl border-2 border-slate-900 flex flex-col items-center gap-1 transition-all ${
                          selected
                            ? 'bg-slate-900 text-yellow-300 shadow-[2px_2px_0px_0px_#1D4ED8] -translate-y-0.5'
                            : 'bg-white hover:bg-slate-50 text-slate-800'
                        }`}
                      >
                        <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-900">
                          <StudentAvatarSvg
                            avatarId={av.id}
                            bgColor={selected ? avatarBg : av.defaultBg}
                          />
                        </div>
                        <span className="text-[10px] font-extrabold text-center leading-tight line-clamp-1">
                          {av.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border-2 border-slate-900 rounded-xl px-3.5 py-2.5">
                  <span className="text-xs font-extrabold text-slate-700">
                    Warna Latar Avatar:
                  </span>
                  <div className="flex items-center gap-2">
                    {AVATAR_BG_COLORS.map((col) => {
                      const active = avatarBg === col.hex;
                      return (
                        <button
                          key={col.id}
                          type="button"
                          aria-label={`Pilih warna ${col.label}`}
                          onClick={() => setAvatarBg(col.hex)}
                          style={{ backgroundColor: col.hex }}
                          className={`w-7 h-7 rounded-full border-2 border-slate-900 flex items-center justify-center transition-transform ${
                            active ? 'scale-115 ring-2 ring-campus-blue' : 'hover:scale-105'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5 text-slate-900" strokeWidth={3} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="submit"
                  className="flex-1 comic-btn bg-campus-blue hover:bg-blue-700 text-white py-3 px-5 text-sm"
                >
                  <IdCard className="w-4 h-4" strokeWidth={2.5} />
                  <span>
                    {studentProfile
                      ? 'Simpan Perubahan KTM'
                      : 'Cetak KTM & Ambil NIM 2026-KK'}
                  </span>
                </button>
                {studentProfile && (
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="comic-btn bg-white hover:bg-slate-100 text-slate-900 py-3 px-4 text-sm"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>
          </section>

          {/* Live KTM Card Preview */}
          <aside className="lg:col-span-5 space-y-2.5">
            <p className="text-xs font-black uppercase tracking-wider text-slate-500 text-center">
              Preview Langsung KTM Digital
            </p>
            <KtmCardView
              profile={{
                nim: studentProfile?.nim || '2026-KK-XXXX',
                username: username
                  ? `@${username.replace(/^@+/, '').replace(/\s+/g, '.').toLowerCase()}`
                  : '@dina.skripsi',
                displayName: username
                  ? username.replace(/^@+/, '').replace(/[._-]+/g, ' ')
                  : 'Dina Skripsi',
                majorId,
                avatarId,
                avatarBg,
                joinedAt: studentProfile?.joinedAt || 'Angkatan 2026',
                votesCount: studentProfile?.votesCount || 0,
                postsCount: studentProfile?.postsCount || 0,
              }}
            />
          </aside>
        </div>
      )}

      {/* === LEADERBOARD FAKULTAS PALING KOMPAK === */}
      <FacultyWarLeaderboard />
    </div>
  );
}
