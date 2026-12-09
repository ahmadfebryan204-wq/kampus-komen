import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  StickyNote,
  Heart,
  Send,
  Pin,
  Flame,
  Clock,
  Sparkles,
  Clapperboard,
} from 'lucide-react';
import { FACULTIES } from '../services/dataService';
import { useCampus } from '../context/CampusContext';
import AvatarIllustration from '../components/AvatarIllustration';
import FacultyLeaderboard from '../components/FacultyLeaderboard';

const FILTER_TABS = [
  { id: 'ramai', label: 'Paling Ramai (Top Like)', icon: Flame },
  { id: 'terbaru', label: 'Terbaru', icon: Clock },
  { id: 'dipin', label: 'Dipin Kreator', icon: Pin },
];

export default function MadingPage() {
  const {
    userKtm,
    userVotes,
    activeEpisode,
    madingList,
    addMadingNote,
    toggleLikeMading,
  } = useCampus();

  const [draft, setDraft] = useState('');
  const [filter, setFilter] = useState('ramai'); // 'ramai' | 'terbaru' | 'dipin'
  const prevLenRef = useRef(madingList.length);

  useEffect(() => {
    if (madingList.length > prevLenRef.current) {
      setDraft('');
    }
    prevLenRef.current = madingList.length;
  }, [madingList.length]);

  const userFaculty = useMemo(
    () =>
      userKtm
        ? FACULTIES.find((f) => f.id === userKtm.facultyId) || FACULTIES[0]
        : null,
    [userKtm]
  );

  const userEpVote = userVotes[activeEpisode.id];
  const userOptionTag = userEpVote
    ? `Tim ${userEpVote.code}`
    : 'Warga Kampus';

  const pinnedCount = useMemo(
    () => madingList.filter((n) => n.isPinned).length,
    [madingList]
  );

  const filteredNotes = useMemo(() => {
    const list = [...madingList];
    if (filter === 'dipin') {
      return list.filter((n) => n.isPinned);
    }
    if (filter === 'ramai') {
      return list.sort((a, b) => b.likes - a.likes);
    }
    // 'terbaru': keep newest first (pinned still visually badged with MASUK VIDEO!)
    return list;
  }, [madingList, filter]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    addMadingNote(trimmed);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* === 1. QUICK POST FORM (AUTO BADGE FAKULTAS & TAG OPSI) === */}
      <section className="comic-card p-4 sm:p-5 bg-gradient-to-br from-[#FEF9C3] via-[#FFFDF5] to-[#FBCFE8]/40 space-y-3">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div className="space-y-1">
            <span className="comic-badge bg-white text-[#1E293B]">
              <StickyNote className="w-3.5 h-3.5 text-[#2563EB]" strokeWidth={2.6} />
              PAPAN MADING KAMPUS
            </span>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1E293B] leading-tight">
              Tempel Saran Gila &amp; Dukunganmu!
            </h1>
          </div>
          <span className="font-mono text-xs font-bold bg-[#1E293B] text-[#FACC15] px-3 py-1 rounded-full">
            {madingList.length} Sticky Notes
          </span>
        </div>

        {/* Auto Identity Strip (Faculty Badge + Chosen Option Tag) */}
        <div className="flex flex-wrap items-center gap-1.5 bg-white border-2 border-[#1E293B] rounded-xl px-3 py-2">
          {userKtm && userFaculty ? (
            <>
              <div className="w-7 h-7 rounded-full border-[1.5px] border-[#1E293B] overflow-hidden shrink-0">
                <AvatarIllustration
                  avatarId={userKtm.avatarId}
                  bgColor={userKtm.avatarBg}
                  rounded="40"
                />
              </div>
              <span className="font-display font-bold text-xs text-[#1E293B]">
                {userKtm.username}
              </span>
              <span
                style={{
                  backgroundColor: userFaculty.color,
                  color: userFaculty.badgeText,
                }}
                className="text-[10px] font-black px-2 py-0.5 rounded-full border border-[#1E293B]"
              >
                {userFaculty.icon} {userFaculty.name}
              </span>
              <span className="text-[10px] font-black bg-[#1E293B] text-[#FACC15] px-2 py-0.5 rounded-full">
                {userOptionTag}
              </span>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600">
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
              Badge Fakultas &amp; Tag Opsi otomatis tampil setelah bikin KTM kilat (&lt; 10 detik)!
            </span>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-2.5">
          <textarea
            rows={2}
            maxLength={140}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Tulis saran gila atau dukunganmu buat Raka..."
            className="comic-input p-3 text-xs sm:text-sm font-semibold resize-none"
          />
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-xs font-extrabold ${
                draft.length >= 125 ? 'text-[#E11D48]' : 'text-slate-600'
              }`}
            >
              {draft.length}/140 karakter • Komentar terlucu bisa masuk Video Episode 2!
            </span>
            <button
              type="submit"
              disabled={!draft.trim()}
              className="comic-btn bg-[#34D399] hover:bg-emerald-400 text-[#1E293B] px-4 py-2 text-xs sm:text-sm font-black shrink-0"
            >
              <Send className="w-3.5 h-3.5" strokeWidth={2.7} />
              <span>Tempel!</span>
            </button>
          </div>
        </form>
      </section>

      {/* === 2. FILTER TABS: Paling Ramai (Top Like) | Terbaru | Dipin Kreator === */}
      <div
        role="tablist"
        aria-label="Filter Mading Kampus"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5"
      >
        {FILTER_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={`comic-btn px-3.5 py-2 text-xs font-black whitespace-nowrap shrink-0 ${
                active
                  ? tab.id === 'ramai'
                    ? 'bg-[#FB7185] text-white'
                    : tab.id === 'dipin'
                    ? 'bg-[#38BDF8] text-[#1E293B]'
                    : 'bg-[#FACC15] text-[#1E293B]'
                  : 'bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" strokeWidth={2.6} />
              <span>{tab.label}</span>
              {tab.id === 'dipin' && (
                <span className="bg-[#1E293B] text-[#FACC15] text-[10px] font-black px-1.5 py-0.2 rounded-full">
                  {pinnedCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* === 3. CORKBOARD STICKY NOTES GRID (TILTED PASTEL CARDS) === */}
      <section
        aria-label="Papan Sticky Notes Mading"
        className="overflow-hidden rounded-3xl border-[2.5px] border-[#1E293B] bg-[#FDE68A]/35 p-4 sm:p-5 shadow-[4px_4px_0px_#1E293B]"
      >
        {filteredNotes.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border-2 border-[#1E293B]">
            <p className="font-display font-bold text-base text-[#1E293B]">
              {filter === 'dipin'
                ? 'Belum ada catatan yang di-pin kreator saat ini.'
                : 'Papan Mading masih kosong — belum ada catatan yang ditempel.'}
            </p>
            <p className="text-xs font-semibold text-slate-600 mt-1">
              Jadilah mahasiswa pertama yang menulis saran kocak buat Raka biar dipilih masuk Video Episode 2 di TikTok &amp; YouTube!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredNotes.map((note, idx) => {
              const fac =
                FACULTIES.find((f) => f.id === note.facultyId) || FACULTIES[0];
              const tiltClass =
                idx % 3 === 0
                  ? 'rotate-[-1deg]'
                  : idx % 3 === 1
                  ? 'rotate-[1deg]'
                  : 'rotate-[-0.5deg]';

              return (
                <motion.article
                  key={note.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={{ backgroundColor: note.noteColor || '#FEF08A' }}
                  className={`relative rounded-2xl border-[2.5px] border-[#1E293B] shadow-[4px_4px_0px_#1E293B] p-4 flex flex-col justify-between gap-3 transition-transform duration-200 hover:rotate-0 hover:-translate-y-0.5 ${tiltClass}`}
                >
                  {/* Decorative Pushpin */}
                  <span
                    aria-hidden="true"
                    className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-[#FB7185] border-2 border-[#1E293B] shadow-[1px_1px_0px_#1E293B]"
                  />

                  {/* Creator Pinned Sticker: "MASUK VIDEO!" */}
                  {note.isPinned && (
                    <div className="flex justify-end -mt-1 -mb-1">
                      <span className="inline-flex items-center gap-1 bg-[#1E293B] text-[#FACC15] text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border-2 border-[#FACC15] shadow-[2px_2px_0px_#E11D48] rotate-[2deg]">
                        <Clapperboard className="w-3 h-3" strokeWidth={2.6} />
                        MASUK VIDEO!
                      </span>
                    </div>
                  )}

                  <div className="space-y-2.5">
                    {/* User Identity + Faculty Badge */}
                    <div className="flex items-start gap-2.5">
                      <div className="w-10 h-10 rounded-full border-2 border-[#1E293B] overflow-hidden shrink-0 shadow-[1.5px_1.5px_0px_#1E293B]">
                        <AvatarIllustration
                          avatarId={note.avatarId}
                          bgColor={note.avatarBg}
                          rounded="40"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-display font-bold text-sm text-[#1E293B] truncate leading-tight">
                          {note.username}
                        </p>
                        <div className="flex flex-wrap items-center gap-1 mt-1">
                          <span
                            style={{
                              backgroundColor: fac.color,
                              color: fac.badgeText,
                            }}
                            className="inline-block text-[9.5px] font-black px-2 py-0.5 rounded-full border border-[#1E293B] leading-none"
                          >
                            {fac.name}
                          </span>
                          <span className="inline-block bg-white/90 text-[#1E293B] text-[9.5px] font-black px-2 py-0.5 rounded-full border border-[#1E293B] leading-none">
                            {note.optionTag}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Note Content */}
                    <p className="text-xs sm:text-sm font-bold text-[#1E293B] leading-relaxed break-words">
                      {note.content}
                    </p>
                  </div>

                  {/* Relative Time + Like/Setuju Button */}
                  <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#1E293B]/20">
                    <span className="text-[10.5px] font-extrabold text-slate-700">
                      {note.createdAt}
                    </span>

                    <button
                      type="button"
                      onClick={() => toggleLikeMading(note.id)}
                      aria-label={`Setuju dengan catatan ${note.username}`}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border-2 border-[#1E293B] text-xs font-black min-h-[44px] shadow-[2px_2px_0px_#1E293B] transition-transform active:scale-95 ${
                        note.likedByMe
                          ? 'bg-[#FB7185] text-white'
                          : 'bg-white hover:bg-[#FFFDF5] text-[#1E293B]'
                      }`}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${
                          note.likedByMe ? 'fill-white' : ''
                        }`}
                        strokeWidth={2.6}
                      />
                      <span>Setuju</span>
                      <span className="font-mono">{note.likes}</span>
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      {/* === 4. LEADERBOARD PERANG FAKULTAS (STEP 5: di tab Mading juga!) === */}
      <FacultyLeaderboard />
    </div>
  );
}
