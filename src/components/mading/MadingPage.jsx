import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  MessageSquarePlus,
  ThumbsUp,
  Sparkles,
  Flame,
  Clock,
  IdCard,
  Check,
  Camera,
} from 'lucide-react';
import { CAMPUS_FACULTIES } from '../../data/mockData';
import { useCampusStore } from '../../store/useCampusStore';

const STICKY_NOTE_OPTIONS = [
  { id: 'bg-yellow-200', label: 'Kuning', hex: '#FEF08A' },
  { id: 'bg-sky-200', label: 'Biru', hex: '#BAE6FD' },
  { id: 'bg-emerald-200', label: 'Hijau', hex: '#A7F3D0' },
  { id: 'bg-pink-200', label: 'Pink', hex: '#FBCFE8' },
  { id: 'bg-purple-200', label: 'Ungu', hex: '#E9D5FF' },
  { id: 'bg-orange-200', label: 'Oranye', hex: '#FED7AA' },
];

const ROTATIONS = [
  'sm:-rotate-1',
  'sm:rotate-1',
  'sm:-rotate-[0.7deg]',
  'sm:rotate-[1.2deg]',
];

export default function MadingPage() {
  const madingPosts = useCampusStore((s) => s.madingPosts);
  const addMadingPost = useCampusStore((s) => s.addMadingPost);
  const toggleLikePost = useCampusStore((s) => s.toggleLikePost);
  const studentProfile = useCampusStore((s) => s.studentProfile);
  const openOnboarding = useCampusStore((s) => s.openOnboarding);
  const episodes = useCampusStore((s) => s.episodes);
  const activeEpisodeId = useCampusStore((s) => s.activeEpisodeId);

  const [sortBy, setSortBy] = useState('latest'); // 'latest' ('Terbaru') | 'popular' ('Paling Ramai')
  const [content, setContent] = useState('');
  const [stickyColor, setStickyColor] = useState('bg-yellow-200');

  const activeEpisode =
    episodes.find((ep) => ep.id === activeEpisodeId) || episodes[0];

  const sortedPosts = useMemo(() => {
    const base =
      sortBy === 'popular'
        ? [...madingPosts].sort((a, b) => b.likes - a.likes)
        : [...madingPosts];
    // Sticky notes pinned by Creator in /admin always appear at the top!
    return base.sort(
      (a, b) => Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned))
    );
  }, [madingPosts, sortBy]);

  const userFaculty = studentProfile
    ? CAMPUS_FACULTIES.find((f) => f.id === studentProfile.majorId)
    : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = content.trim().slice(0, 140);
    if (!trimmed) return;

    if (!studentProfile) {
      openOnboarding(
        'Ambil KTM kilat (< 10 detik) biar sticky note-mu tampil pakai badge Fakultas resmi!',
        () => {
          useCampusStore.getState().addMadingPost({
            content: trimmed,
            stickyColor,
          });
          setContent('');
        }
      );
      return;
    }

    const ok = addMadingPost({
      content: trimmed,
      stickyColor,
    });
    if (ok) {
      setContent('');
    }
  };

  const resolveFacultyMeta = (post) => {
    const byId = post.facultyId
      ? CAMPUS_FACULTIES.find((f) => f.id === post.facultyId)
      : null;
    if (byId) return byId;
    const byName = CAMPUS_FACULTIES.find(
      (f) => f.name.toLowerCase() === (post.major || '').toLowerCase()
    );
    return byName || { name: post.major || 'Kampus', icon: '🎓', color: '#1D4ED8' };
  };

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="comic-card bg-amber-300 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 bg-slate-900 text-yellow-300 text-[11px] font-black uppercase px-2.5 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              Mading Kampus • Sticky Notes Episode {activeEpisode.number}
            </span>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900 leading-tight">
              Papan Tempel Komentar Warga!
            </h1>
            <p className="text-xs sm:text-sm font-bold text-slate-800">
              Tulis komentar kocak seputar masalah episode aktif (maks. 140 karakter). Sticky note{' '}
              <span className="underline decoration-2">Paling Ramai</span> bakal di-screenshot kreator buat masuk Video Episode {activeEpisode.number + 1}!
            </p>
          </div>

          <div className="comic-card-sm bg-white px-4 py-2.5 text-center shrink-0">
            <span className="block font-display font-bold text-2xl text-campus-blue leading-none">
              {madingPosts.length}
            </span>
            <span className="text-[11px] font-extrabold text-slate-600 uppercase">
              Sticky Notes
            </span>
          </div>
        </div>
      </section>

      {/* Sticky Note Composer (Max 140 Chars) */}
      <section className="comic-card bg-white p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display font-bold text-base sm:text-lg text-slate-900 flex items-center gap-2">
            <MessageSquarePlus className="w-5 h-5 text-campus-blue" strokeWidth={2.5} />
            Tulis Sticky Note Baru
          </h2>

          {studentProfile && userFaculty ? (
            <span
              style={{ backgroundColor: userFaculty.color }}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-white border-2 border-slate-900 rounded-full px-3 py-0.5 shadow-[1.5px_1.5px_0px_0px_#0F172A]"
            >
              <span>{userFaculty.icon}</span>
              <span>
                {studentProfile.username} • {userFaculty.name}
              </span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() =>
                openOnboarding(
                  'Daftar kilat (< 10 detik) biar sticky note-mu punya badge Fakultas!'
                )
              }
              className="inline-flex items-center gap-1 text-xs font-extrabold text-campus-blue hover:underline"
            >
              <IdCard className="w-3.5 h-3.5" />
              Ambil KTM & Badge Fakultas
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Paper Color Picker */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-slate-600">
              Pilih Warna Kertas Tempel:
            </span>
            <div className="flex items-center gap-2">
              {STICKY_NOTE_OPTIONS.map((opt) => {
                const selected = stickyColor === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-label={`Kertas ${opt.label}`}
                    onClick={() => setStickyColor(opt.id)}
                    style={{ backgroundColor: opt.hex }}
                    className={`w-7 h-7 rounded-lg border-2 border-slate-900 flex items-center justify-center transition-transform ${
                      selected
                        ? 'scale-115 shadow-[2px_2px_0px_0px_#0F172A] -translate-y-0.5'
                        : 'hover:scale-105'
                    }`}
                  >
                    {selected && (
                      <Check className="w-3.5 h-3.5 text-slate-900" strokeWidth={3} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 140-Char Textarea Previewing Chosen Sticky Color */}
          <div className="relative">
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value.slice(0, 140))}
              placeholder="Tulis ide konyol atau komentar singkatmu tentang kunci proyektor hilang (maks. 140 karakter)..."
              maxLength={140}
              required
              className={`w-full ${stickyColor} border-2 border-slate-900 rounded-2xl px-4 py-3 text-sm font-bold text-slate-900 placeholder:text-slate-600/70 focus:outline-none focus:ring-2 focus:ring-campus-blue shadow-[3px_3px_0px_0px_#0F172A] resize-none transition-colors`}
            />
            <span
              className={`absolute bottom-2.5 right-3 font-mono text-xs font-black px-2 py-0.5 rounded-md border border-slate-900/30 bg-white/80 ${
                content.length >= 130 ? 'text-red-600' : 'text-slate-700'
              }`}
            >
              {content.length}/140
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-slate-500">
              💡 Menempel sticky note menambah <strong>+10 Bantuan</strong> untuk Fakultasmu!
            </span>
            <button
              type="submit"
              className="comic-btn bg-campus-blue hover:bg-blue-700 text-white px-5 py-2.5 text-sm w-full sm:w-auto"
            >
              📌 Tempel ke Papan Mading
            </button>
          </div>
        </form>
      </section>

      {/* Simple Filter Bar: "Terbaru" & "Paling Ramai" */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 bg-white border-2 border-slate-900 rounded-2xl p-1.5 shadow-comic-sm">
          <button
            type="button"
            onClick={() => setSortBy('latest')}
            className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold px-4 py-2 rounded-xl transition-all ${
              sortBy === 'latest'
                ? 'bg-yellow-300 text-slate-900 border-2 border-slate-900 shadow-[2px_2px_0px_0px_#0F172A]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Clock className="w-4 h-4" strokeWidth={2.6} />
            <span>Terbaru</span>
          </button>

          <button
            type="button"
            onClick={() => setSortBy('popular')}
            className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-extrabold px-4 py-2 rounded-xl transition-all ${
              sortBy === 'popular'
                ? 'bg-red-500 text-white border-2 border-slate-900 shadow-[2px_2px_0px_0px_#0F172A]'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Flame className="w-4 h-4" strokeWidth={2.6} />
            <span>Paling Ramai</span>
          </button>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-600">
          <Camera className="w-4 h-4 text-campus-blue" strokeWidth={2.5} />
          Siap di-screenshot Kreator untuk Episode {activeEpisode.number + 1}
        </span>
      </section>

      {/* Authentic Corkboard Container with Colorful Sticky Notes */}
      <section
        aria-label="Papan Gabus Mading Kampus"
        style={{
          backgroundColor: '#C98A53',
          backgroundImage:
            'radial-gradient(#9C6234 1.3px, transparent 1.3px), radial-gradient(#E0A976 1.2px, #C98A53 1.2px)',
          backgroundSize: '22px 22px',
          backgroundPosition: '0 0, 11px 11px',
        }}
        className="rounded-3xl border-[4px] border-slate-900 shadow-comic-lg p-4 sm:p-6 relative"
      >
        {/* Decorative Wooden Corkboard Corner Screws */}
        <span className="hidden sm:block absolute top-2.5 left-2.5 w-3 h-3 rounded-full bg-slate-800 border border-amber-200" />
        <span className="hidden sm:block absolute top-2.5 right-2.5 w-3 h-3 rounded-full bg-slate-800 border border-amber-200" />
        <span className="hidden sm:block absolute bottom-2.5 left-2.5 w-3 h-3 rounded-full bg-slate-800 border border-amber-200" />
        <span className="hidden sm:block absolute bottom-2.5 right-2.5 w-3 h-3 rounded-full bg-slate-800 border border-amber-200" />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 pt-2">
          {sortedPosts.map((post, idx) => {
            const facMeta = resolveFacultyMeta(post);
            const rotClass = ROTATIONS[idx % ROTATIONS.length];
            const isTopViral = sortBy === 'popular' && idx < 2;

            return (
              <motion.article
                key={post.id}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.2 }}
                className={`relative p-4 rounded-xl border-[2.5px] border-slate-900 shadow-[4px_5px_0px_0px_rgba(15,23,42,0.88)] flex flex-col justify-between transition-transform hover:rotate-0 hover:-translate-y-0.5 ${
                  post.stickyColor || 'bg-yellow-200'
                } ${rotClass}`}
              >
                {/* Thumbtack Pin */}
                <span
                  aria-hidden="true"
                  className={`absolute -top-3 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-slate-900 shadow-[1px_2px_0px_0px_#0F172A] ${
                    post.pinColor || 'bg-red-500'
                  }`}
                />

                <div className="space-y-2.5 pt-1">
                  {/* Top Row: Username + Faculty Badge */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-extrabold text-sm text-slate-900 truncate">
                        {post.author}
                      </p>
                      <span
                        style={{ backgroundColor: facMeta.color }}
                        className="inline-flex items-center gap-1 text-[10px] font-black uppercase text-white px-2 py-0.5 rounded-md border border-slate-900 mt-0.5"
                      >
                        <span>{facMeta.icon}</span>
                        <span>{facMeta.name}</span>
                      </span>
                    </div>

                    {post.isPinned ? (
                      <span className="inline-flex items-center gap-0.5 bg-slate-900 text-yellow-300 text-[9px] font-black uppercase px-2 py-0.5 rounded-full border border-yellow-300 shrink-0">
                        📌 Dipin
                      </span>
                    ) : (
                      isTopViral && (
                        <span className="inline-flex items-center gap-0.5 bg-red-600 text-yellow-200 text-[9px] font-black uppercase px-2 py-0.5 rounded-full border border-slate-900 shrink-0">
                          🔥 Top #{idx + 1}
                        </span>
                      )
                    )}
                  </div>

                  {/* Sticky Note Comment Text (<= 140 chars) */}
                  <p className="text-sm font-bold text-slate-900 leading-snug break-words">
                    &ldquo;{post.content}&rdquo;
                  </p>
                </div>

                {/* Footer: Timestamp + Like / Setuju Button */}
                <div className="mt-4 pt-2.5 border-t border-slate-900/15 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold text-slate-700">
                    {post.createdAt}
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleLikePost(post.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 border-slate-900 text-xs font-black transition-all active:translate-y-0.5 ${
                      post.likedByMe
                        ? 'bg-rose-500 text-white shadow-none'
                        : 'bg-white text-slate-900 shadow-[2px_2px_0px_0px_#0F172A] hover:bg-rose-50'
                    }`}
                  >
                    <ThumbsUp
                      className={`w-3.5 h-3.5 ${post.likedByMe ? 'fill-current' : ''}`}
                      strokeWidth={2.5}
                    />
                    <span>Setuju ({post.likes})</span>
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
