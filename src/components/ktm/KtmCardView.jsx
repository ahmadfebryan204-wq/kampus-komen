import React from 'react';
import { GraduationCap, Award } from 'lucide-react';
import {
  CAMPUS_FACULTIES,
  STUDENT_AVATARS,
  getContributionRank,
} from '../../data/mockData';
import StudentAvatarSvg from './StudentAvatarSvg';

export default function KtmCardView({ profile }) {
  const faculty =
    CAMPUS_FACULTIES.find((f) => f.id === profile?.majorId) ||
    CAMPUS_FACULTIES[0];
  const avatar =
    STUDENT_AVATARS.find((a) => a.id === profile?.avatarId) ||
    STUDENT_AVATARS[0];
  const rank = getContributionRank(profile);
  const bgColor = profile?.avatarBg || avatar.defaultBg || '#FEF08A';

  return (
    <div className="relative overflow-hidden rounded-3xl border-[3px] border-slate-900 shadow-comic-lg bg-white max-w-md mx-auto text-left">
      {/* Holographic Shimmer Layer */}
      <div className="ktm-shimmer pointer-events-none absolute inset-0 z-20" />

      {/* Card Header Strip */}
      <div
        className="px-4 sm:px-5 py-3.5 text-white border-b-[3px] border-slate-900 flex items-center justify-between gap-2 relative"
        style={{ backgroundColor: faculty.color }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-yellow-300 border-2 border-slate-900 flex items-center justify-center shrink-0 shadow-[2px_2px_0px_0px_#0F172A]">
            <GraduationCap className="w-6 h-6 text-slate-900" strokeWidth={2.5} />
          </div>
          <div className="leading-tight min-w-0">
            <p className="text-[10px] font-black uppercase tracking-widest text-yellow-200 truncate">
              Kartu Tanda Mahasiswa
            </p>
            <p className="font-display font-bold text-lg tracking-tight truncate">
              KAMPUS KOMEN
            </p>
          </div>
        </div>
        <span className="font-mono text-xs font-black bg-slate-900 text-yellow-300 px-2.5 py-1 rounded-lg border border-white/30 shrink-0">
          2026
        </span>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 space-y-4 bg-gradient-to-br from-white via-[#FFFDF5] to-blue-50/70">
        <div className="flex items-center gap-3.5 sm:gap-4">
          {/* Illustrated SVG Character Portrait */}
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-[2.5px] border-slate-900 shadow-comic-sm overflow-hidden shrink-0">
            <StudentAvatarSvg avatarId={avatar.id} bgColor={bgColor} />
          </div>

          {/* Identity & Dynamic Contribution Rank */}
          <div className="min-w-0 flex-1 space-y-1">
            <div
              style={{ backgroundColor: rank.badgeHex, color: rank.textHex }}
              className="inline-flex items-center gap-1 text-[10px] font-black uppercase border-[1.5px] border-slate-900 rounded-full px-2.5 py-0.5 shadow-[1.5px_1.5px_0px_0px_#0F172A]"
            >
              <Award className="w-3 h-3 shrink-0" strokeWidth={2.6} />
              <span>
                {rank.emoji} {rank.title}
              </span>
            </div>

            <h3 className="font-display font-bold text-xl text-slate-900 truncate leading-tight pt-0.5">
              {profile?.displayName || 'Warga Kampus'}
            </h3>
            <p className="text-sm font-extrabold text-campus-blue truncate">
              {profile?.username || '@kamu.tiktok'}
            </p>
          </div>
        </div>

        {/* NIM & Fakultas Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-2.5 rounded-xl bg-white border-2 border-slate-900 shadow-[2px_2px_0px_0px_#0F172A]">
            <span className="block text-[10px] font-black uppercase text-slate-400">
              Nomor NIM
            </span>
            <span className="font-mono font-bold text-xs sm:text-sm text-slate-900">
              {profile?.nim || '2026-KK-XXXX'}
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-white border-2 border-slate-900 shadow-[2px_2px_0px_0px_#0F172A]">
            <span className="block text-[10px] font-black uppercase text-slate-400">
              Fakultas / Kubu
            </span>
            <span
              className="font-extrabold text-xs sm:text-sm line-clamp-1"
              style={{ color: faculty.color }}
            >
              {faculty.icon} {faculty.name}
            </span>
          </div>
        </div>

        {/* Motto & Stylized Barcode */}
        <div className="pt-2.5 border-t-2 border-dashed border-slate-300 flex items-center justify-between gap-3">
          <div className="text-[11px] font-bold text-slate-600 leading-tight min-w-0">
            <p className="truncate text-slate-800">{faculty.motto}</p>
            <p className="text-slate-400">
              Terdaftar: {profile?.joinedAt || 'Angkatan 2026'}
            </p>
          </div>

          <div
            aria-hidden="true"
            className="flex items-end gap-[2px] h-8 px-2 py-1 bg-white border border-slate-900 rounded-md shrink-0"
          >
            {[3, 1, 2, 1, 3, 2, 1, 2, 3, 1, 2, 1, 3].map((w, i) => (
              <span
                key={i}
                className="bg-slate-900 h-full inline-block"
                style={{ width: `${w}px` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
