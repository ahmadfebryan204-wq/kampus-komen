import React from 'react';

/**
 * 6 Karakter Avatar SVG Ilustratif Lucu (Comic Campus Style)
 * Mendukung warna latar custom (`bgColor`) yang dipilih pengguna.
 */
export default function StudentAvatarSvg({
  avatarId = 'skripsi',
  bgColor = '#FEF08A',
  className = 'w-full h-full',
}) {
  return (
    <svg
      viewBox="0 0 80 80"
      className={`block select-none ${className}`}
      role="img"
      aria-label={`Avatar ${avatarId}`}
    >
      {/* Background Fill */}
      <rect x="0" y="0" width="80" height="80" rx="18" fill={bgColor} />
      {/* Subtle Comic Halftone Dots */}
      <circle cx="14" cy="14" r="3" fill="#FFFFFF" opacity="0.55" />
      <circle cx="67" cy="18" r="4" fill="#FFFFFF" opacity="0.45" />
      <circle cx="12" cy="64" r="2.5" fill="#0F172A" opacity="0.08" />

      {/* === 1. PEJUANG SKRIPSI (Toga + Kacamata + Jas Almamater) === */}
      {avatarId === 'skripsi' && (
        <g stroke="#0F172A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 78 C16 58, 64 58, 64 78 Z" fill="#1D4ED8" />
          <path d="M33 61 L40 73 L47 61 Z" fill="#FFFFFF" />
          <circle cx="40" cy="41" r="18" fill="#FDE68A" />
          <path d="M22 38 C24 26, 56 26, 58 38 C51 33, 29 33, 22 38 Z" fill="#1E293B" />
          {/* Mortarboard Toga */}
          <polygon points="40,12 66,22 40,31 14,22" fill="#0F172A" />
          <line x1="60" y1="24" x2="60" y2="36" stroke="#FACC15" strokeWidth="3" />
          <circle cx="60" cy="37" r="2.5" fill="#FACC15" stroke="#0F172A" strokeWidth="2" />
          {/* Glasses & Smile */}
          <circle cx="33" cy="42" r="5.2" fill="#FFFFFF" fillOpacity="0.6" strokeWidth="2.5" />
          <circle cx="47" cy="42" r="5.2" fill="#FFFFFF" fillOpacity="0.6" strokeWidth="2.5" />
          <line x1="38.2" y1="42" x2="41.8" y2="42" strokeWidth="2.5" />
          <circle cx="33" cy="42" r="1.8" fill="#0F172A" stroke="none" />
          <circle cx="47" cy="42" r="1.8" fill="#0F172A" stroke="none" />
          <path d="M35 50 Q40 55 45 50" fill="none" strokeWidth="2.6" />
        </g>
      )}

      {/* === 2. SI PALING NGODING (Hoodie + Headphone Kuning) === */}
      {avatarId === 'ngoding' && (
        <g stroke="#0F172A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 78 C15 57, 65 57, 65 78 Z" fill="#2563EB" />
          <line x1="35" y1="62" x2="35" y2="74" stroke="#FEF08A" strokeWidth="2.5" />
          <line x1="45" y1="62" x2="45" y2="74" stroke="#FEF08A" strokeWidth="2.5" />
          {/* Headphone Arc */}
          <path d="M17 40 C17 16, 63 16, 63 40" fill="none" stroke="#0F172A" strokeWidth="5" />
          <circle cx="40" cy="41" r="18" fill="#FED7AA" />
          <path d="M22 36 C25 22, 55 22, 58 36 C50 30, 32 31, 22 36 Z" fill="#0F172A" />
          {/* Headphone Cups */}
          <rect x="13" y="33" width="9" height="16" rx="4.5" fill="#FACC15" />
          <rect x="58" y="33" width="9" height="16" rx="4.5" fill="#FACC15" />
          {/* Eyes & Grin */}
          <circle cx="33" cy="42" r="2.3" fill="#0F172A" stroke="none" />
          <circle cx="47" cy="42" r="2.3" fill="#0F172A" stroke="none" />
          <rect x="34" y="48" width="12" height="5" rx="2.5" fill="#FFFFFF" strokeWidth="2.2" />
        </g>
      )}

      {/* === 3. DUTA KANTIN (Topi Baseball + Senyum Ceria) === */}
      {avatarId === 'kantin' && (
        <g stroke="#0F172A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 78 C16 58, 64 58, 64 78 Z" fill="#16A34A" />
          <circle cx="40" cy="42" r="18" fill="#FDE68A" />
          {/* Cap */}
          <path d="M21 34 C22 17, 58 17, 59 34 Z" fill="#F59E0B" />
          <path d="M20 34 L66 34 C66 38, 52 39, 20 36 Z" fill="#DC2626" />
          {/* Happy Winking Eyes */}
          <path d="M30 42 Q33 38 36 42" fill="none" strokeWidth="2.8" />
          <circle cx="47" cy="42" r="2.4" fill="#0F172A" stroke="none" />
          <circle cx="28" cy="47" r="3" fill="#FB7185" opacity="0.6" stroke="none" />
          <circle cx="52" cy="47" r="3" fill="#FB7185" opacity="0.6" stroke="none" />
          <path d="M34 49 Q40 56 46 49 Z" fill="#EF4444" strokeWidth="2.4" />
        </g>
      )}

      {/* === 4. PEMBALAP PARKIR (Helm Retro + Visor Keren) === */}
      {avatarId === 'parkir' && (
        <g stroke="#0F172A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 78 C16 58, 64 58, 64 78 Z" fill="#EA580C" />
          {/* Helmet Shell */}
          <circle cx="40" cy="39" r="22" fill="#EF4444" />
          <path d="M36 17 H44 V26 H36 Z" fill="#FFFFFF" />
          {/* Face Opening */}
          <rect x="24" y="31" width="32" height="21" rx="9" fill="#FED7AA" />
          {/* Cool Sunglasses */}
          <rect x="27" y="34" width="11" height="7" rx="2" fill="#0F172A" />
          <rect x="42" y="34" width="11" height="7" rx="2" fill="#0F172A" />
          <line x1="38" y1="37" x2="42" y2="37" strokeWidth="2.5" />
          <path d="M36 46 Q41 49 45 45" fill="none" strokeWidth="2.4" />
        </g>
      )}

      {/* === 5. AKTIVIS KAMPUS (Headband Semangat + Ekspresi Orasi) === */}
      {avatarId === 'aktivis' && (
        <g stroke="#0F172A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 78 C16 58, 64 58, 64 78 Z" fill="#DC2626" />
          <circle cx="40" cy="41" r="18" fill="#FDBA74" />
          <path d="M21 34 C23 19, 57 19, 59 34 Z" fill="#1E293B" />
          {/* Red-Yellow Headband */}
          <rect x="21" y="29" width="38" height="7" rx="3" fill="#FACC15" />
          {/* Determined Brows & Eyes */}
          <line x1="29" y1="39" x2="36" y2="41" strokeWidth="2.8" />
          <line x1="51" y1="39" x2="44" y2="41" strokeWidth="2.8" />
          <circle cx="33" cy="44" r="2.2" fill="#0F172A" stroke="none" />
          <circle cx="47" cy="44" r="2.2" fill="#0F172A" stroke="none" />
          <ellipse cx="40" cy="52" rx="4.5" ry="3.5" fill="#EF4444" strokeWidth="2.4" />
        </g>
      )}

      {/* === 6. ANAK SENJA ARTSY (Baret Ungu + Kacamata Estetik) === */}
      {avatarId === 'senja' && (
        <g stroke="#0F172A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 78 C16 58, 64 58, 64 78 Z" fill="#9333EA" />
          <circle cx="40" cy="42" r="18" fill="#FEF08A" />
          <path d="M22 39 C22 27, 58 27, 58 39 C50 34, 30 34, 22 39 Z" fill="#4C1D95" />
          {/* Artist Beret */}
          <ellipse cx="42" cy="24" rx="20" ry="8" fill="#A855F7" transform="rotate(-8 42 24)" />
          <line x1="42" y1="13" x2="44" y2="17" strokeWidth="3" />
          {/* Round Frames */}
          <circle cx="33" cy="43" r="5" fill="#FFFFFF" fillOpacity="0.5" strokeWidth="2.4" />
          <circle cx="47" cy="43" r="5" fill="#FFFFFF" fillOpacity="0.5" strokeWidth="2.4" />
          <line x1="38" y1="43" x2="42" y2="43" strokeWidth="2.4" />
          <circle cx="33" cy="43" r="1.8" fill="#0F172A" stroke="none" />
          <circle cx="47" cy="43" r="1.8" fill="#0F172A" stroke="none" />
          <path d="M36 51 Q40 54 44 51" fill="none" strokeWidth="2.5" />
        </g>
      )}
    </svg>
  );
}
