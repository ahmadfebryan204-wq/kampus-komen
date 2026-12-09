import React, { useMemo } from 'react';
import { CAMPUS_CROWD_AVATARS, CAMPUS_MAJORS } from '../../data/mockData';

function ChibiFaceSvg({ hair, skin, shirt, acc }) {
  return (
    <svg viewBox="0 0 36 36" className="w-full h-full block">
      {/* Shirt / Shoulders */}
      <path
        d="M6 35 C6 26, 30 26, 30 35 Z"
        fill={shirt}
        stroke="#0F172A"
        strokeWidth="2.2"
      />
      {/* Head */}
      <circle
        cx="18"
        cy="17"
        r="10.5"
        fill={skin}
        stroke="#0F172A"
        strokeWidth="2.2"
      />
      {/* Hair Top / Bangs */}
      <path
        d="M7.5 16 C7.5 8.5, 28.5 8.5, 28.5 16 C25.5 12.5, 21 13, 18 12.5 C14.5 13, 10.5 12.5, 7.5 16 Z"
        fill={hair}
        stroke="#0F172A"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Accessories */}
      {acc === 'cap' && (
        <path
          d="M7 13 C9 7, 27 7, 29 13 L33 14.5 L7 14 Z"
          fill={shirt}
          stroke="#0F172A"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}
      {acc === 'helmet' && (
        <path
          d="M6.5 16 C6.5 6.5, 29.5 6.5, 29.5 16 L27 14 L9 14 Z"
          fill="#EF4444"
          stroke="#0F172A"
          strokeWidth="2"
        />
      )}
      {acc === 'beret' && (
        <ellipse
          cx="19"
          cy="8.5"
          rx="9.5"
          ry="4"
          fill="#9333EA"
          stroke="#0F172A"
          strokeWidth="2"
        />
      )}
      {acc === 'headset' && (
        <>
          <rect x="5" y="14" width="3.5" height="6" rx="1.5" fill="#FACC15" stroke="#0F172A" strokeWidth="1.6" />
          <rect x="27.5" y="14" width="3.5" height="6" rx="1.5" fill="#FACC15" stroke="#0F172A" strokeWidth="1.6" />
        </>
      )}
      {/* Eyes */}
      <circle cx="14.3" cy="17.8" r="1.5" fill="#0F172A" />
      <circle cx="21.7" cy="17.8" r="1.5" fill="#0F172A" />
      {/* Glasses */}
      {acc === 'glasses' && (
        <g stroke="#0F172A" strokeWidth="1.5" fill="none">
          <circle cx="14.3" cy="17.8" r="3.1" fill="#FFFFFF" fillOpacity="0.35" />
          <circle cx="21.7" cy="17.8" r="3.1" fill="#FFFFFF" fillOpacity="0.35" />
          <line x1="17.4" y1="17.8" x2="18.6" y2="17.8" />
        </g>
      )}
      {/* Blush & Smile */}
      <circle cx="11.5" cy="20.2" r="1.4" fill="#FB7185" opacity="0.65" />
      <circle cx="24.5" cy="20.2" r="1.4" fill="#FB7185" opacity="0.65" />
      <path
        d="M15.3 21.3 Q18 23.6 20.7 21.3"
        fill="none"
        stroke="#0F172A"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function ChibiAvatarLayer({
  activeAvatarId,
  onSelectAvatar,
  studentProfile,
}) {
  const allAvatars = useMemo(() => {
    if (!studentProfile) return CAMPUS_CROWD_AVATARS;
    const major =
      CAMPUS_MAJORS.find((m) => m.id === studentProfile.majorId) ||
      CAMPUS_MAJORS[0];

    const selfAvatar = {
      id: 'av-self',
      username: studentProfile.username,
      faculty: major.shortFaculty || major.name,
      zoneId: 'parkiran',
      x: 500,
      y: 388,
      bg: studentProfile.avatarBg || '#FEF08A',
      shirt: major.color,
      hair: '#0F172A',
      skin: '#FDE68A',
      acc: 'cap',
      mood: `NIM ${studentProfile.nim} siap bantu misi!`,
      isSelf: true,
    };

    return [...CAMPUS_CROWD_AVATARS, selfAvatar];
  }, [studentProfile]);

  return (
    <div className="absolute inset-0 pointer-events-none">
      {allAvatars.map((av, idx) => {
        const isActive = activeAvatarId === av.id;
        const showBelow = av.y < 145;
        const animDuration = `${2.2 + (idx % 5) * 0.32}s`;
        const animDelay = `${(idx % 7) * 0.22}s`;
        const tooltipLabel = `${av.username} - ${av.faculty}`;

        return (
          <div
            key={av.id}
            style={{
              left: `${av.x}px`,
              top: `${av.y}px`,
              zIndex: isActive ? 70 : av.isSelf ? 38 : 25,
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-auto"
          >
            {/* Idle Bounce Wrapper */}
            <div
              style={{
                animationDuration: animDuration,
                animationDelay: animDelay,
              }}
              className="animate-float-slow relative flex flex-col items-center"
            >
              {/* Avatar Chibi Button */}
              <button
                type="button"
                aria-label={tooltipLabel}
                onMouseEnter={() => onSelectAvatar(av.id)}
                onMouseLeave={() => {
                  if (activeAvatarId === av.id) onSelectAvatar(null);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectAvatar(isActive ? null : av.id);
                }}
                style={{ backgroundColor: av.bg }}
                className={`relative w-9 h-9 rounded-full border-[2.5px] border-slate-900 shadow-[2px_2px_0px_0px_#0F172A] overflow-visible transition-transform duration-150 focus:outline-none ${
                  isActive
                    ? 'scale-125 ring-2 ring-yellow-300'
                    : 'hover:scale-115'
                } ${av.isSelf ? 'ring-2 ring-campus-blue' : ''}`}
              >
                <div className="w-full h-full rounded-full overflow-hidden">
                  <ChibiFaceSvg
                    hair={av.hair}
                    skin={av.skin}
                    shirt={av.shirt}
                    acc={av.acc}
                  />
                </div>

                {/* Live Online Green Dot */}
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 border-[1.5px] border-slate-900" />

                {/* "KAMU" Badge if registered user */}
                {av.isSelf && (
                  <span className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 bg-campus-blue text-yellow-300 text-[8px] font-black px-1.5 py-0.2 rounded-full border border-slate-900 whitespace-nowrap">
                    KAMU
                  </span>
                )}
              </button>

              {/* Hover / Tap Tooltip */}
              {isActive && (
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                  className={`absolute ${
                    showBelow ? 'top-11' : 'bottom-11'
                  } left-1/2 -translate-x-1/2 bg-slate-900 text-white border-2 border-yellow-300 rounded-xl px-2.5 py-1.5 shadow-[3px_3px_0px_0px_#0F172A] whitespace-nowrap z-50 pointer-events-auto`}
                >
                  <p className="text-[11px] font-extrabold text-yellow-300 leading-tight">
                    {tooltipLabel}
                  </p>
                  {av.mood && (
                    <p className="text-[10px] font-semibold text-slate-200 leading-tight mt-0.5">
                      {av.mood}
                    </p>
                  )}
                  <span
                    aria-hidden="true"
                    className={`absolute left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-slate-900 rotate-45 ${
                      showBelow
                        ? '-top-1.5 border-l-2 border-t-2 border-yellow-300'
                        : '-bottom-1.5 border-r-2 border-b-2 border-yellow-300'
                    }`}
                  />
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
