import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Crown, Medal, Share2, Users, Flame, Trophy } from 'lucide-react';
import { CAMPUS_FACULTIES } from '../../data/mockData';
import { useCampusStore } from '../../store/useCampusStore';

const PODIUM_STYLES = [
  {
    rank: 1,
    badgeLabel: 'JUARA 1 KOMPAK',
    medalEmoji: '👑',
    cardBg: 'bg-gradient-to-br from-yellow-200 via-amber-100 to-yellow-50',
    pillBg: 'bg-amber-400 text-slate-900',
    Icon: Crown,
  },
  {
    rank: 2,
    badgeLabel: 'PERINGKAT 2',
    medalEmoji: '🥈',
    cardBg: 'bg-gradient-to-br from-slate-200 via-slate-100 to-white',
    pillBg: 'bg-slate-300 text-slate-900',
    Icon: Medal,
  },
  {
    rank: 3,
    badgeLabel: 'PERINGKAT 3',
    medalEmoji: '🥉',
    cardBg: 'bg-gradient-to-br from-orange-200 via-amber-100/70 to-white',
    pillBg: 'bg-orange-300 text-slate-900',
    Icon: Medal,
  },
];

export default function FacultyWarLeaderboard() {
  const facultyScores = useCampusStore((s) => s.facultyScores);
  const studentProfile = useCampusStore((s) => s.studentProfile);
  const showToast = useCampusStore((s) => s.showToast);
  const openOnboarding = useCampusStore((s) => s.openOnboarding);

  const rankedFaculties = useMemo(() => {
    return CAMPUS_FACULTIES.map((fac) => {
      const stat = facultyScores?.[fac.id] || {
        bantuan: fac.initialBantuan,
        voters: fac.initialVoters,
      };
      return {
        ...fac,
        bantuan: stat.bantuan,
        voters: stat.voters,
        isUserFaculty: studentProfile?.majorId === fac.id,
      };
    }).sort((a, b) => b.bantuan - a.bantuan);
  }, [facultyScores, studentProfile]);

  const topThree = rankedFaculties.slice(0, 3);
  const challengers = rankedFaculties.slice(3);
  const maxBantuan = rankedFaculties[0]?.bantuan || 1;
  const thirdPlaceBantuan = rankedFaculties[2]?.bantuan || 0;

  const userFacultyObj = rankedFaculties.find((f) => f.isUserFaculty);

  const handleRallyFriends = async () => {
    const facName = userFacultyObj?.name || 'Fakultas Kita';
    const text = `🔥 PERANG FAKULTAS KAMPUS KOMEN! Kubu ${facName} butuh bantuanmu di Episode 1! Buruan masuk web & vote sekarang biar ${facName} naik Juara 1! 👑`;

    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Perang Fakultas Kampus Komen',
          text,
        });
        return;
      } catch {}
    }

    try {
      await navigator.clipboard.writeText(text);
      showToast(
        `Pesan ajakan kubu ${facName} disalin! Siap tempel ke grup WA jurusan!`,
        'success'
      );
    } catch {
      showToast(text, 'info');
    }
  };

  return (
    <section
      aria-label="Leaderboard Fakultas Paling Kompak"
      className="comic-card bg-white p-4 sm:p-6 space-y-5"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 bg-red-500 text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-slate-900">
            <Flame className="w-3.5 h-3.5 text-yellow-300" strokeWidth={2.6} />
            Perang Fakultas Live
          </span>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900 mt-1 flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-500 shrink-0" strokeWidth={2.6} />
            <span>Leaderboard &ldquo;Fakultas Paling Kompak&rdquo;</span>
          </h2>
          <p className="text-xs sm:text-sm font-medium text-slate-600">
            Dihitung dari total bantuan voting, dorongan semangat, & tempelan Mading tiap fakultas!
          </p>
        </div>

        {studentProfile ? (
          <button
            type="button"
            onClick={handleRallyFriends}
            className="comic-btn bg-yellow-300 hover:bg-yellow-400 text-slate-900 px-4 py-2.5 text-xs sm:text-sm shrink-0"
          >
            <Share2 className="w-4 h-4" strokeWidth={2.6} />
            <span>Ajak Anak {userFacultyObj?.name}!</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              openOnboarding('Pilih fakultasmu untuk ikut membela kubu di Perang Fakultas!')
            }
            className="comic-btn bg-campus-blue hover:bg-blue-700 text-white px-4 py-2.5 text-xs sm:text-sm shrink-0"
          >
            <span>Pilih Kubu Fakultasmu</span>
          </button>
        )}
      </div>

      {/* Top 3 Podium with Crown & Medals */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {topThree.map((fac, idx) => {
          const style = PODIUM_STYLES[idx];
          return (
            <motion.div
              key={fac.id}
              layout
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className={`relative p-4 rounded-2xl border-2 border-slate-900 shadow-comic-sm ${
                style.cardBg
              } ${fac.isUserFaculty ? 'ring-2 ring-campus-blue' : ''}`}
            >
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <span
                  className={`inline-flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border-[1.5px] border-slate-900 ${style.pillBg}`}
                >
                  <span>{style.medalEmoji}</span>
                  <span>{style.badgeLabel}</span>
                </span>

                {fac.isUserFaculty && (
                  <span className="text-[10px] font-black uppercase bg-campus-blue text-white px-2 py-0.5 rounded-full border border-slate-900">
                    Kubu Kamu
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div
                  style={{ backgroundColor: fac.color }}
                  className="w-12 h-12 rounded-2xl border-2 border-slate-900 shadow-[2px_2px_0px_0px_#0F172A] flex items-center justify-center text-2xl text-white shrink-0"
                >
                  {fac.icon}
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-lg text-slate-900 truncate leading-tight">
                    {fac.name}
                  </h3>
                  <p className="text-[11px] font-bold text-slate-600 truncate">
                    {fac.motto}
                  </p>
                </div>
              </div>

              <div className="mt-3.5 pt-2.5 border-t border-slate-900/15 flex items-center justify-between text-xs font-extrabold">
                <span className="inline-flex items-center gap-1 text-slate-700">
                  <Users className="w-3.5 h-3.5" />
                  {new Intl.NumberFormat('id-ID').format(fac.voters)} warga
                </span>
                <span className="font-mono text-sm font-black text-slate-900 bg-white/90 px-2.5 py-0.5 rounded-lg border border-slate-900">
                  {new Intl.NumberFormat('id-ID').format(fac.bantuan)} Bantuan
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Ranks #4 - #6 Challengers */}
      <div className="space-y-2">
        <p className="text-[11px] font-black uppercase tracking-wider text-slate-500">
          Kubu Penantang (Kejar Posisi Top 3!)
        </p>
        {challengers.map((fac, idx) => {
          const rankNum = idx + 4;
          const pct = Math.round((fac.bantuan / maxBantuan) * 100);
          const gapToTop3 = Math.max(1, thirdPlaceBantuan - fac.bantuan + 1);

          return (
            <motion.div
              key={fac.id}
              layout
              className={`p-3 rounded-2xl border-2 border-slate-900 ${
                fac.isUserFaculty ? 'bg-yellow-50 ring-2 ring-campus-blue' : 'bg-slate-50'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono text-xs font-black w-6 h-6 rounded-lg bg-slate-900 text-white flex items-center justify-center shrink-0">
                    #{rankNum}
                  </span>
                  <span className="text-slate-900 truncate">
                    {fac.icon} {fac.name}
                  </span>
                  {fac.isUserFaculty && (
                    <span className="text-[10px] font-black uppercase bg-campus-blue text-white px-2 py-0.5 rounded-full">
                      Kubu Kamu
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="hidden sm:inline text-[11px] font-bold text-slate-500">
                    Butuh +{gapToTop3} ke Top 3
                  </span>
                  <span className="font-mono text-xs font-black text-slate-900">
                    {new Intl.NumberFormat('id-ID').format(fac.bantuan)} Bantuan
                  </span>
                </div>
              </div>

              <div className="w-full h-2.5 bg-white rounded-full border border-slate-900 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: fac.color }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
