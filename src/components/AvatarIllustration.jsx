import React from 'react';

/**
 * 6 Avatar Karakter Ilustratif SVG (STEP 3 Blueprint):
 * kacamata, hoodie, topi, headphone, bob (rambut bob), santai (gaya santai)
 */
export default function AvatarIllustration({
  avatarId = 'kacamata',
  bgColor = '#38BDF8',
  className = 'w-full h-full',
  rounded = '18',
  width,
  height,
}) {
  return (
    <svg
      viewBox="0 0 80 80"
      width={width}
      height={height}
      className={`block select-none ${className}`}
      role="img"
      aria-label={`Avatar ${avatarId}`}
    >
      <rect x="0" y="0" width="80" height="80" rx={rounded} fill={bgColor} />
      <circle cx="14" cy="14" r="3" fill="#FFFFFF" opacity="0.55" />
      <circle cx="67" cy="18" r="3.8" fill="#FFFFFF" opacity="0.45" />

      {/* 1. KACAMATA */}
      {avatarId === 'kacamata' && (
        <g stroke="#1E293B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 79 C16 58, 64 58, 64 79 Z" fill="#2563EB" />
          <path d="M33 61 L40 72 L47 61 Z" fill="#FFFFFF" />
          <circle cx="40" cy="40" r="18" fill="#FDE68A" />
          <path d="M22 36 C24 20, 56 20, 58 36 C50 30, 30 30, 22 36 Z" fill="#1E293B" />
          <circle cx="32.5" cy="41" r="5.5" fill="#FFFFFF" fillOpacity="0.65" strokeWidth="2.6" />
          <circle cx="47.5" cy="41" r="5.5" fill="#FFFFFF" fillOpacity="0.65" strokeWidth="2.6" />
          <line x1="38" y1="41" x2="42" y2="41" strokeWidth="2.6" />
          <circle cx="32.5" cy="41" r="1.9" fill="#1E293B" stroke="none" />
          <circle cx="47.5" cy="41" r="1.9" fill="#1E293B" stroke="none" />
          <path d="M35 50 Q40 54.5 45 50" fill="none" strokeWidth="2.6" />
        </g>
      )}

      {/* 2. HOODIE */}
      {avatarId === 'hoodie' && (
        <g stroke="#1E293B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 79 C12 52, 68 52, 68 79 Z" fill="#FB7185" />
          <path d="M18 42 C18 16, 62 16, 62 42 C62 56, 54 61, 40 61 C26 61, 18 56, 18 42 Z" fill="#F43F5E" />
          <circle cx="40" cy="42" r="16" fill="#FED7AA" />
          <path d="M25 36 C28 26, 52 26, 55 36 C48 31, 32 31, 25 36 Z" fill="#1E293B" />
          <line x1="34" y1="62" x2="34" y2="74" stroke="#FFFDF5" strokeWidth="2.6" />
          <line x1="46" y1="62" x2="46" y2="74" stroke="#FFFDF5" strokeWidth="2.6" />
          <circle cx="34" cy="42" r="2.1" fill="#1E293B" stroke="none" />
          <circle cx="46" cy="42" r="2.1" fill="#1E293B" stroke="none" />
          <path d="M35 49 Q40 53.5 45 49" fill="none" strokeWidth="2.5" />
        </g>
      )}

      {/* 3. TOPI */}
      {avatarId === 'topi' && (
        <g stroke="#1E293B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 79 C16 58, 64 58, 64 79 Z" fill="#F97316" />
          <circle cx="40" cy="42" r="18" fill="#FDE68A" />
          <path d="M21 34 C22 17, 58 17, 59 34 Z" fill="#1E293B" />
          <path d="M19 34 L67 34 C66 38.5, 52 39, 19 36 Z" fill="#FACC15" />
          <path d="M30 42 Q33 38 36 42" fill="none" strokeWidth="2.8" />
          <circle cx="47" cy="42" r="2.3" fill="#1E293B" stroke="none" />
          <circle cx="28" cy="47" r="2.8" fill="#FB7185" opacity="0.6" stroke="none" />
          <circle cx="52" cy="47" r="2.8" fill="#FB7185" opacity="0.6" stroke="none" />
          <path d="M34 49 Q40 56 46 49 Z" fill="#FB7185" strokeWidth="2.2" />
        </g>
      )}

      {/* 4. HEADPHONE */}
      {avatarId === 'headphone' && (
        <g stroke="#1E293B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 79 C15 58, 65 58, 65 79 Z" fill="#0F766E" />
          <path d="M17 40 C17 15, 63 15, 63 40" fill="none" stroke="#1E293B" strokeWidth="5.2" />
          <circle cx="40" cy="41" r="18" fill="#FED7AA" />
          <path d="M22 36 C25 22, 55 22, 58 36 C50 30, 32 31, 22 36 Z" fill="#1E293B" />
          <rect x="12" y="33" width="9.5" height="16" rx="4.5" fill="#FACC15" />
          <rect x="58.5" y="33" width="9.5" height="16" rx="4.5" fill="#FACC15" />
          <circle cx="33" cy="42" r="2.2" fill="#1E293B" stroke="none" />
          <circle cx="47" cy="42" r="2.2" fill="#1E293B" stroke="none" />
          <rect x="34" y="48.5" width="12" height="5" rx="2.5" fill="#FFFFFF" strokeWidth="2.2" />
        </g>
      )}

      {/* 5. RAMBUT BOB */}
      {avatarId === 'bob' && (
        <g stroke="#1E293B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 79 C16 58, 64 58, 64 79 Z" fill="#9333EA" />
          {/* Back Bob Hair */}
          <path d="M18 42 C18 18, 62 18, 62 42 L64 56 C56 59, 24 59, 16 56 Z" fill="#3B0764" />
          <circle cx="40" cy="41" r="16.5" fill="#FDE68A" />
          {/* Cute Bangs + Hairpin */}
          <path d="M23 37 C26 24, 54 24, 57 37 C49 32, 31 32, 23 37 Z" fill="#3B0764" />
          <rect x="47" y="29" width="8" height="3.5" rx="1.7" fill="#FACC15" strokeWidth="1.6" />
          <circle cx="33.5" cy="42" r="2.1" fill="#1E293B" stroke="none" />
          <circle cx="46.5" cy="42" r="2.1" fill="#1E293B" stroke="none" />
          <circle cx="29" cy="46.5" r="2.8" fill="#FB7185" opacity="0.6" stroke="none" />
          <circle cx="51" cy="46.5" r="2.8" fill="#FB7185" opacity="0.6" stroke="none" />
          <path d="M35.5 49.5 Q40 53.5 44.5 49.5" fill="none" strokeWidth="2.4" />
        </g>
      )}

      {/* 6. GAYA SANTAI */}
      {avatarId === 'santai' && (
        <g stroke="#1E293B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 79 C16 58, 64 58, 64 79 Z" fill="#10B981" />
          {/* Lanyard Strap */}
          <path d="M32 61 L40 76 L48 61" fill="none" stroke="#FACC15" strokeWidth="3.2" />
          <circle cx="40" cy="41" r="18" fill="#FDBA74" />
          {/* Messy Chill Hair */}
          <path d="M21 36 C21 20, 42 15, 52 22 C58 24, 60 30, 59 36 C51 29, 30 30, 21 36 Z" fill="#1E293B" />
          {/* Cool Sunglasses */}
          <rect x="26" y="36" width="12" height="7.5" rx="2.5" fill="#1E293B" />
          <rect x="42" y="36" width="12" height="7.5" rx="2.5" fill="#1E293B" />
          <line x1="38" y1="39.5" x2="42" y2="39.5" strokeWidth="2.5" />
          <path d="M35 49.5 Q41 53 46 48.5" fill="none" strokeWidth="2.6" />
        </g>
      )}
    </svg>
  );
}
