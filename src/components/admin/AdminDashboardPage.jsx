import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Lock,
  Unlock,
  Video,
  Save,
  Pin,
  Trash2,
  ArrowLeft,
  Sparkles,
  Check,
  RotateCcw,
  Copy,
  Database,
  AlertCircle,
  Sliders,
  MessageSquareText,
} from 'lucide-react';
import { EPISODE_PRESETS, CAMPUS_FACULTIES } from '../../data/mockData';
import { useCampusStore } from '../../store/useCampusStore';
import { campusService } from '../../services/campusService';

export default function AdminDashboardPage() {
  const isAdminAuthenticated = useCampusStore((s) => s.isAdminAuthenticated);
  const verifyAdminPin = useCampusStore((s) => s.verifyAdminPin);
  const logoutAdmin = useCampusStore((s) => s.logoutAdmin);
  const exitAdminRoute = useCampusStore((s) => s.exitAdminRoute);

  const episodes = useCampusStore((s) => s.episodes);
  const activeEpisodeId = useCampusStore((s) => s.activeEpisodeId);
  const buildings = useCampusStore((s) => s.buildings);
  const madingPosts = useCampusStore((s) => s.madingPosts);

  const applyEpisodePreset = useCampusStore((s) => s.applyEpisodePreset);
  const saveActiveEpisodeConfig = useCampusStore(
    (s) => s.saveActiveEpisodeConfig
  );
  const startCinematicRecording = useCampusStore(
    (s) => s.startCinematicRecording
  );
  const togglePinMadingPost = useCampusStore((s) => s.togglePinMadingPost);
  const deleteMadingPost = useCampusStore((s) => s.deleteMadingPost);
  const toggleEpisodeLock = useCampusStore((s) => s.toggleEpisodeLock);
  const resetDemoData = useCampusStore((s) => s.resetDemoData);
  const showToast = useCampusStore((s) => s.showToast);

  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const activeEpisode =
    episodes.find((ep) => ep.id === activeEpisodeId) || episodes[0];

  // Editable Episode Form State
  const [title, setTitle] = useState(activeEpisode.title);
  const [videoHook, setVideoHook] = useState(activeEpisode.videoHook || '');
  const [storySummary, setStorySummary] = useState(activeEpisode.storySummary);
  const [locationIds, setLocationIds] = useState(
    activeEpisode.locationIds || ['gkb']
  );
  const [alertBubble, setAlertBubble] = useState(
    buildings.find((b) => activeEpisode.locationIds?.includes(b.id))
      ?.alertBubble || 'Masalah aktif! Butuh bantuan!'
  );
  const [progressCurrent, setProgressCurrent] = useState(
    activeEpisode.progressCurrent || 3420
  );
  const [progressTarget, setProgressTarget] = useState(
    activeEpisode.progressTarget || 5000
  );
  const [optionsForm, setOptionsForm] = useState(
    activeEpisode.options.map((o) => ({
      code: o.code,
      title: o.title,
      description: o.description,
      votes: o.votes,
      color: o.color,
    }))
  );

  // Sync form whenever active episode changes (e.g. clicking a Preset!)
  useEffect(() => {
    setTitle(activeEpisode.title);
    setVideoHook(activeEpisode.videoHook || '');
    setStorySummary(activeEpisode.storySummary);
    setLocationIds(activeEpisode.locationIds || ['gkb']);
    const firstImpact = buildings.find((b) =>
      activeEpisode.locationIds?.includes(b.id)
    );
    if (firstImpact?.alertBubble) {
      setAlertBubble(firstImpact.alertBubble);
    }
    setProgressCurrent(activeEpisode.progressCurrent || 0);
    setProgressTarget(activeEpisode.progressTarget || 5000);
    setOptionsForm(
      activeEpisode.options.map((o) => ({
        code: o.code,
        title: o.title,
        description: o.description,
        votes: o.votes,
        color: o.color,
      }))
    );
  }, [activeEpisode, buildings]);

  const providerInfo = campusService.getProviderInfo();

  const handlePinSubmit = (e) => {
    e.preventDefault();
    const ok = verifyAdminPin(pinInput);
    if (!ok) {
      setPinError(true);
      setPinInput('');
    } else {
      setPinError(false);
    }
  };

  const toggleZoneSelection = (zoneId) => {
    setLocationIds((prev) => {
      if (prev.includes(zoneId)) {
        return prev.length > 1 ? prev.filter((id) => id !== zoneId) : prev;
      }
      return [...prev, zoneId];
    });
  };

  const handleOptionChange = (idx, field, val) => {
    setOptionsForm((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
  };

  const handleSaveEpisode = (e) => {
    e.preventDefault();
    saveActiveEpisodeConfig({
      title,
      videoHook,
      storySummary,
      locationIds,
      alertBubble,
      progressCurrent,
      progressTarget,
      options: optionsForm,
    });
  };

  const handleCopyScriptSummary = async () => {
    const sorted = [...activeEpisode.options].sort((a, b) => b.votes - a.votes);
    const total = sorted.reduce((sum, o) => sum + o.votes, 0);
    const winner = sorted[0];
    const pct = total > 0 ? Math.round((winner.votes / total) * 100) : 0;
    const pinnedNotes = madingPosts
      .filter((p) => p.isPinned)
      .map((p) => `- ${p.author} (${p.major}): "${p.content}"`)
      .join('\n');

    const text = [
      `=== BAHAN NASKAH VIDEO TIKTOK KAMPUS KOMEN ===`,
      `Episode Selesai: ${activeEpisode.title}`,
      `Progress Bantuan: ${activeEpisode.progressCurrent} / ${activeEpisode.progressTarget}`,
      `Pemenang Voting: Opsi ${winner.code} (${pct}% / ${winner.votes} suara)`,
      `Tindakan Terpilih: "${winner.title}"`,
      pinnedNotes ? `\nKomentar Mading Terpin:\n${pinnedNotes}` : '',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      showToast('Ringkasan naskah & komentar terpin berhasil disalin!', 'success');
    } catch {
      showToast(`Pemenang: Opsi ${winner.code} (${pct}%)`, 'info');
    }
  };

  // === 1. PIN GATE VIEW ===
  if (!isAdminAuthenticated) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-3 py-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="w-full max-w-md comic-card bg-white overflow-hidden"
        >
          <div className="bg-slate-900 text-white px-5 py-4 border-b-2 border-slate-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-yellow-300" strokeWidth={2.6} />
              <span className="font-display font-bold text-lg">
                Area Rahasia Kreator (/admin)
              </span>
            </div>
            <span className="font-mono text-[11px] bg-red-500 text-white px-2 py-0.5 rounded-full font-bold">
              RESTRICTED
            </span>
          </div>

          <form onSubmit={handlePinSubmit} className="p-5 sm:p-6 space-y-4">
            <p className="text-xs sm:text-sm font-semibold text-slate-600 leading-relaxed">
              Masukkan 6 digit PIN Kreator untuk membuka pengaturan episode,
              moderasi Mading, dan <strong>Mode Rekam TikTok</strong>.
            </p>

            <div>
              <label className="block text-xs font-black uppercase text-slate-700 mb-1.5">
                PIN Akses Kreator
              </label>
              <input
                type="password"
                inputMode="numeric"
                autoFocus
                required
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  if (pinError) setPinError(false);
                }}
                placeholder="••••••"
                maxLength={12}
                className="comic-input text-center font-mono text-2xl tracking-[0.4em] font-black py-3"
              />
              {pinError && (
                <p className="mt-2 text-xs font-extrabold text-red-600 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  PIN salah! Gunakan PIN default kreator (123456).
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full comic-btn bg-yellow-300 hover:bg-yellow-400 text-slate-900 py-3 px-5 text-sm sm:text-base"
            >
              <Unlock className="w-4 h-4" strokeWidth={2.6} />
              <span>Buka Dashboard Kreator</span>
            </button>

            <button
              type="button"
              onClick={() => exitAdminRoute('peta')}
              className="w-full comic-btn bg-white hover:bg-slate-100 text-slate-700 py-2.5 px-4 text-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Halaman Publik</span>
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  // Sorted Mading list (pinned first) for moderation
  const moderatedPosts = [...madingPosts].sort(
    (a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned))
  );

  // === 2. UNLOCKED SECRET ADMIN DASHBOARD ===
  return (
    <div className="space-y-6 pb-10">
      {/* Studio Top Bar */}
      <section className="comic-card bg-slate-900 text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 bg-yellow-300 text-slate-900 text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full">
              <Sliders className="w-3.5 h-3.5" strokeWidth={2.6} />
              Dashboard Admin Rahasia • /admin
            </span>
            <span className="inline-flex items-center gap-1 bg-slate-800 text-emerald-300 border border-emerald-400/40 text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full">
              <Database className="w-3 h-3" />
              DB: {providerInfo.realtimeReady ? 'SUPABASE LIVE' : 'LOCAL MOCK (Siap Supabase)'}
            </span>
          </div>
          <h1 className="font-display font-bold text-xl sm:text-2xl text-white">
            Pusat Kendali Konten & Studio Rekam TikTok
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exitAdminRoute('peta')}
            className="comic-btn bg-white hover:bg-slate-100 text-slate-900 px-3.5 py-2 text-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ke Web Publik</span>
          </button>
          <button
            type="button"
            onClick={logoutAdmin}
            className="comic-btn bg-red-500 hover:bg-red-600 text-white px-3.5 py-2 text-xs"
          >
            <Lock className="w-4 h-4" />
            <span>Kunci /admin</span>
          </button>
        </div>
      </section>

      {/* === FITUR 2: MODE REKAM TIKTOK (CINEMATIC RECORDING) === */}
      <section className="comic-card bg-gradient-to-br from-purple-700 via-indigo-700 to-slate-900 text-white p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 bg-yellow-300 text-slate-900 text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full border border-slate-900">
              <Video className="w-3.5 h-3.5" strokeWidth={2.6} />
              Cinematic Screen-Record Mode
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl leading-tight">
              Mode Rekam TikTok (1-Klik Intro Episode Baru!)
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100 font-medium leading-relaxed">
              Otomatis <strong>menyembunyikan seluruh tombol admin</strong>,
              menganimasikan bar kolaborasi penuh ke <strong>100%</strong> dengan
              confetti, lalu memunculkan <strong>Pop-Up Pemenang Voting</strong>{' '}
              agar siap kamu rekam layar untuk pembukaan video berikutnya!
            </p>
          </div>

          <button
            type="button"
            onClick={startCinematicRecording}
            className="comic-btn bg-yellow-300 hover:bg-yellow-400 text-slate-900 px-6 py-4 text-sm sm:text-base shrink-0"
          >
            <Video className="w-5 h-5 text-red-600" strokeWidth={2.6} />
            <span>Mode Rekam TikTok (Cinematic Recording)</span>
          </button>
        </div>
      </section>

      {/* === FITUR 1: PENGATURAN EPISODE AKTIF + PRESET SIAP KLIK === */}
      <section className="comic-card bg-white p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-slate-100 pb-4">
          <div>
            <span className="text-[11px] font-black uppercase text-campus-blue">
              Tanpa Ubah Kode
            </span>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900">
              1. Pengaturan Episode Aktif & Preset Cerita
            </h2>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopyScriptSummary}
              className="comic-btn bg-sky-200 hover:bg-sky-300 text-slate-900 px-3 py-2 text-xs"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Salin Bahan Naskah</span>
            </button>
            <button
              type="button"
              onClick={() => toggleEpisodeLock(activeEpisode.id)}
              className="comic-btn bg-amber-200 hover:bg-amber-300 text-slate-900 px-3 py-2 text-xs"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>
                {activeEpisode.votingLocked ? 'Buka Kunci Voting' : 'Kunci Voting'}
              </span>
            </button>
          </div>
        </div>

        {/* Ready-to-Click Presets */}
        <div className="space-y-2">
          <label className="block text-xs font-black uppercase text-slate-700">
            ⚡ Preset Siap Klik (Ganti Cerita Seketika):
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            {EPISODE_PRESETS.map((preset) => {
              const isCurrent = activeEpisode.title === preset.title;
              return (
                <button
                  key={preset.presetId}
                  type="button"
                  onClick={() => applyEpisodePreset(preset.presetId)}
                  className={`text-left p-3.5 rounded-2xl border-2 border-slate-900 transition-all flex items-start justify-between gap-2 ${
                    isCurrent
                      ? 'bg-yellow-200 shadow-comic-sm ring-2 ring-campus-blue'
                      : 'bg-slate-50 hover:bg-yellow-50'
                  }`}
                >
                  <div>
                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase bg-slate-900 text-yellow-300 px-2 py-0.5 rounded-md mb-1">
                      <Sparkles className="w-3 h-3" />
                      Preset Ep. {preset.number}
                    </span>
                    <p className="text-xs sm:text-sm font-extrabold text-slate-900 leading-snug">
                      {preset.presetLabel}
                    </p>
                  </div>
                  {isCurrent && (
                    <span className="w-6 h-6 rounded-full bg-emerald-500 text-white border border-slate-900 flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Episode Form */}
        <form onSubmit={handleSaveEpisode} className="space-y-4 pt-2">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-8">
              <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                Judul & Badge Episode Aktif
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="comic-input font-bold"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                Bantuan Awal
              </label>
              <input
                type="number"
                min={0}
                value={progressCurrent}
                onChange={(e) => setProgressCurrent(e.target.value)}
                className="comic-input font-mono font-bold"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                Target Bantuan
              </label>
              <input
                type="number"
                min={100}
                value={progressTarget}
                onChange={(e) => setProgressTarget(e.target.value)}
                className="comic-input font-mono font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                Deskripsi Masalah Episode
              </label>
              <textarea
                rows={3}
                required
                value={storySummary}
                onChange={(e) => setStorySummary(e.target.value)}
                className="comic-input resize-none"
              />
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                  Kutipan Hook Video TikTok
                </label>
                <input
                  type="text"
                  value={videoHook}
                  onChange={(e) => setVideoHook(e.target.value)}
                  className="comic-input"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-700 mb-1">
                  Teks Bubble Darurat di Peta
                </label>
                <input
                  type="text"
                  value={alertBubble}
                  onChange={(e) => setAlertBubble(e.target.value)}
                  placeholder="Contoh: Kehabisan nasi & antrean membludak!"
                  className="comic-input"
                />
              </div>
            </div>
          </div>

          {/* Problem Zones Multi-Picker */}
          <div>
            <label className="block text-xs font-black uppercase text-slate-700 mb-1.5">
              Zona Gedung yang Bermasalah di Peta Kampus (Klik untuk toggle):
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {buildings.map((b) => {
                const selected = locationIds.includes(b.id);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => toggleZoneSelection(b.id)}
                    className={`p-2.5 rounded-xl border-2 border-slate-900 text-left text-xs font-extrabold transition-all flex items-center gap-1.5 ${
                      selected
                        ? 'bg-red-500 text-white shadow-[2px_2px_0px_0px_#0F172A]'
                        : 'bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{b.iconEmoji}</span>
                    <span className="truncate">{b.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 Voting Options Editor */}
          <div className="space-y-2.5">
            <label className="block text-xs font-black uppercase text-slate-700">
              3 Opsi Voting Penonton (A / B / C):
            </label>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              {optionsForm.map((opt, idx) => (
                <div
                  key={opt.code}
                  className="p-3.5 rounded-2xl bg-slate-50 border-2 border-slate-900 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{ backgroundColor: opt.color }}
                      className="text-white font-display font-bold text-sm px-2.5 py-0.5 rounded-lg border border-slate-900"
                    >
                      Opsi {opt.code}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-slate-500">
                        Suara:
                      </span>
                      <input
                        type="number"
                        min={0}
                        value={opt.votes}
                        onChange={(e) =>
                          handleOptionChange(idx, 'votes', e.target.value)
                        }
                        className="w-20 bg-white border-2 border-slate-900 rounded-lg px-2 py-1 text-xs font-mono font-bold"
                      />
                    </div>
                  </div>

                  <input
                    type="text"
                    required
                    value={opt.title}
                    onChange={(e) =>
                      handleOptionChange(idx, 'title', e.target.value)
                    }
                    placeholder={`Judul Opsi ${opt.code}`}
                    className="comic-input text-xs font-extrabold"
                  />

                  <textarea
                    rows={2}
                    value={opt.description}
                    onChange={(e) =>
                      handleOptionChange(idx, 'description', e.target.value)
                    }
                    placeholder={`Penjelasan singkat Opsi ${opt.code}`}
                    className="comic-input text-xs resize-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={resetDemoData}
              className="comic-btn bg-white hover:bg-red-50 text-red-600 px-4 py-2.5 text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Semua ke Default Awal</span>
            </button>

            <button
              type="submit"
              className="comic-btn bg-campus-blue hover:bg-blue-700 text-white px-6 py-3 text-sm"
            >
              <Save className="w-4 h-4" strokeWidth={2.6} />
              <span>Simpan & Terapkan ke Web Live</span>
            </button>
          </div>
        </form>
      </section>

      {/* === FITUR 3: MODERASI MADING (PIN KE ATAS & HAPUS) === */}
      <section className="comic-card bg-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MessageSquareText
              className="w-5 h-5 text-campus-blue"
              strokeWidth={2.6}
            />
            <div>
              <h2 className="font-display font-bold text-xl text-slate-900">
                3. Moderasi Mading Kampus ({moderatedPosts.length} Komentar)
              </h2>
              <p className="text-xs font-semibold text-slate-500">
                Klik <strong>Pin ke Atas</strong> untuk menyorot komentar di urutan pertama video, atau <strong>Hapus</strong> untuk membuang spam.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          {moderatedPosts.map((post) => {
            const fac =
              CAMPUS_FACULTIES.find((f) => f.id === post.facultyId) ||
              CAMPUS_FACULTIES.find((f) => f.name === post.major);

            return (
              <div
                key={post.id}
                className={`p-3.5 rounded-2xl border-2 border-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  post.isPinned ? 'bg-yellow-100 ring-2 ring-amber-500' : 'bg-slate-50'
                }`}
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {post.isPinned && (
                      <span className="inline-flex items-center gap-1 bg-slate-900 text-yellow-300 text-[10px] font-black uppercase px-2 py-0.5 rounded-full">
                        📌 Dipin ke Atas
                      </span>
                    )}
                    <span className="font-extrabold text-sm text-slate-900">
                      {post.author}
                    </span>
                    <span
                      style={{ backgroundColor: fac?.color || '#1D4ED8' }}
                      className="text-[10px] font-black uppercase text-white px-2 py-0.5 rounded border border-slate-900"
                    >
                      {fac?.name || post.major}
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      • 👍 {post.likes} Setuju • {post.createdAt}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-slate-800 break-words">
                    &ldquo;{post.content}&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => togglePinMadingPost(post.id)}
                    className={`comic-btn px-3 py-2 text-xs ${
                      post.isPinned
                        ? 'bg-amber-400 text-slate-900'
                        : 'bg-white hover:bg-yellow-100 text-slate-900'
                    }`}
                  >
                    <Pin className="w-3.5 h-3.5" strokeWidth={2.5} />
                    <span>{post.isPinned ? 'Lepas Pin' : 'Pin ke Atas'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteMadingPost(post.id)}
                    className="comic-btn bg-red-500 hover:bg-red-600 text-white px-3 py-2 text-xs"
                  >
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={2.5} />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            );
          })}

          {moderatedPosts.length === 0 && (
            <p className="text-center text-sm font-bold text-slate-500 py-6">
              Tidak ada komentar di Mading saat ini.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
