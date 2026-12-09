/**
 * src/services/dataService.js
 * Layer data terpisah (Mock Data + localStorage) sesuai STEP 0 & STEP 1 Blueprint.
 * 100% siap migrasi ke Supabase Realtime di STEP 6 tanpa ubah komponen UI.
 */

import { SUPABASE_CONFIG, isSupabaseConfigured } from '../lib/supabaseClient';

const STORAGE_KEY = 'kampus_komen_bp_v1';
const KTM_STORAGE_KEY = 'kampus_komen_ktm_v1';

export { SUPABASE_CONFIG, isSupabaseConfigured };

export const FACULTIES = [
  {
    id: 'teknik',
    name: 'Teknik',
    shortName: 'Teknik',
    color: '#F97316', // Oranye
    lightBg: '#FFEDD5',
    badgeText: '#FFFFFF',
    icon: '⚙️',
    motto: 'Solidaritas & Kabel Cadangan!',
    initialVotes: 845,
  },
  {
    id: 'ilkom',
    name: 'Ilmu Komputer',
    shortName: 'Ilmu Komputer',
    color: '#2563EB', // Biru
    lightBg: '#DBEAFE',
    badgeText: '#FFFFFF',
    icon: '💻',
    motto: 'Anti Panik Layar No Signal!',
    initialVotes: 790,
  },
  {
    id: 'feb',
    name: 'Ekonomi & Bisnis',
    shortName: 'Ekonomi & Bisnis',
    color: '#EAB308', // Kuning
    lightBg: '#FEF9C3',
    badgeText: '#1E293B',
    icon: '📈',
    motto: 'Cuan & Diplomasi Kantin!',
    initialVotes: 655,
  },
  {
    id: 'fkip',
    name: 'Keguruan & Pendidikan',
    shortName: 'Keguruan & Pendidikan',
    color: '#10B981', // Hijau
    lightBg: '#D1FAE5',
    badgeText: '#FFFFFF',
    icon: '📚',
    motto: 'Sabar Menghadapi Dosen Killer!',
    initialVotes: 510,
  },
  {
    id: 'fsrd',
    name: 'Seni & Desain',
    shortName: 'Seni & Desain',
    color: '#9333EA', // Ungu
    lightBg: '#F3E8FF',
    badgeText: '#FFFFFF',
    icon: '🎨',
    motto: 'Estetik Walau Begadang UAS!',
    initialVotes: 545,
  },
  {
    id: 'hukum',
    name: 'Hukum & Sosial',
    shortName: 'Hukum & Sosial',
    color: '#EF4444', // Merah
    lightBg: '#FEE2E2',
    badgeText: '#FFFFFF',
    icon: '⚖️',
    motto: 'Siap Nego Pak Hendra!',
    initialVotes: 495,
  },
];

export const AVATAR_STYLES = [
  { id: 'kacamata', label: 'Kacamata', defaultBg: '#38BDF8' },
  { id: 'hoodie', label: 'Hoodie', defaultBg: '#FB7185' },
  { id: 'topi', label: 'Topi', defaultBg: '#FACC15' },
  { id: 'headphone', label: 'Headphone', defaultBg: '#34D399' },
  { id: 'bob', label: 'Rambut Bob', defaultBg: '#E9D5FF' },
  { id: 'santai', label: 'Gaya Santai', defaultBg: '#FED7AA' },
];

export const AVATAR_BG_PALETTE = [
  { id: 'yellow', label: 'Campus Yellow', hex: '#FACC15' },
  { id: 'sky', label: 'Sky Blue', hex: '#38BDF8' },
  { id: 'mint', label: 'Mint Green', hex: '#34D399' },
  { id: 'coral', label: 'Alert Coral', hex: '#FB7185' },
  { id: 'lilac', label: 'Soft Lilac', hex: '#E9D5FF' },
  { id: 'peach', label: 'Warm Peach', hex: '#FED7AA' },
];

export const INITIAL_FACULTY_SCORES = Object.fromEntries(
  FACULTIES.map((f) => [f.id, f.initialVotes])
);

/**
 * Menghitung Pangkat Kontribusi dinamis (STEP 3 Blueprint):
 * - Belum vote: "Maba Nyasar"
 * - Sudah vote 1x: "Penyelamat Presentasi"
 * - Vote + Mading: "Aktivis Kampus Elite"
 */
export function getStudentRank(userKtm) {
  const hasVoted = (userKtm?.votesCount || 0) >= 1;
  const hasPosted = (userKtm?.postsCount || 0) >= 1;

  if (hasVoted && hasPosted) {
    return {
      level: 3,
      label: 'Aktivis Kampus Elite',
      emoji: '👑',
      bgHex: '#34D399',
      textHex: '#1E293B',
      progress: 100,
      hint: 'Pangkat tertinggi aktif! Kamu sudah vote misi & bersuara di Mading.',
    };
  }

  if (hasVoted) {
    return {
      level: 2,
      label: 'Penyelamat Presentasi',
      emoji: '⚡',
      bgHex: '#38BDF8',
      textHex: '#1E293B',
      progress: 65,
      hint: 'Tulis 1 komentar di Mading untuk naik jadi "Aktivis Kampus Elite"!',
    };
  }

  return {
    level: 1,
    label: 'Maba Nyasar',
    emoji: '🌱',
    bgHex: '#FACC15',
    textHex: '#1E293B',
    progress: 22,
    hint: 'Ikut Vote di Episode 1 untuk naik jadi "Penyelamat Presentasi"!',
  };
}

/**
 * 6 Gedung / Zona Kampus (Koordinat ruang SVG 1000 x 660)
 */
export const INITIAL_BUILDINGS = [
  {
    id: 'gerbang',
    name: 'Gerbang Utama & Pos Satpam',
    shortLabel: 'Gerbang & Satpam',
    zoneCode: 'ZONA 01',
    emoji: '🚧',
    status: 'normal',
    upcomingLabel: null,
    mapPos: { x: 195, y: 505 },
    pinPos: { x: 195, y: 422 },
    crowdCount: 184,
    description:
      'Lokasi pembuka Video 1! Pagi terlihat damai sambil dengar burung berkicau, padahal di sini juga tempat mahasiswa telat mendadak jadi paling ramah sedunia menyapa Pak Satpam biar lolos tanpa ditanya KTM.',
    alertBubble: 'Antrean masuk pagi rame!',
  },
  {
    id: 'gkb',
    name: 'Gedung Kuliah Bersama (GKB)',
    shortLabel: 'Gedung GKB (Lt. 2)',
    zoneCode: 'ZONA 02',
    emoji: '🏛️',
    status: 'active_crisis', // ZONA MASALAH AKTIF EPISODE 1
    upcomingLabel: null,
    mapPos: { x: 500, y: 185 },
    pinPos: { x: 500, y: 66 },
    crowdCount: 412,
    description:
      'Gedung paling ikonik yang lift-nya selalu penuh tepat pukul 07.59. Lantai 2 hari ini resmi berubah menjadi zona perang presentasi UAS gara-gara ulah Doni yang ceroboh!',
    alertBubble: 'DARURAT! Kabel Proyektor Patah!',
    crisisSummary:
      'Doni tersandung kabel proyektor saat persiapan presentasi UAS bersama Raka! Ujung port HDMI patah, remote terpental masuk kolong lemari terkunci, layar langsung biru "NO SIGNAL", sementara Pak Hendra (Dosen Killer) tinggal 10 langkah dari pintu kelas!',
  },
  {
    id: 'kantin',
    name: 'Kantin Kejujuran',
    shortLabel: 'Kantin Kejujuran',
    zoneCode: 'ZONA 03',
    emoji: '🍜',
    status: 'normal',
    upcomingLabel: 'Episode 2: Segera',
    mapPos: { x: 810, y: 205 },
    pinPos: { x: 810, y: 92 },
    crowdCount: 268,
    description:
      'Markas besar es teh jumbo, gorengan hangat, dan gosip satu angkatan. Ibu Penjaga Kantin terkenal punya gantungan kunci keramat + remote universal di laci rahasia. (Rumor: dapur mulai berasap menuju Episode 2!)',
    alertBubble: 'DARURAT! Nasi Habis & Kompor Macet!',
    crisisSummary:
      'Antrean mahasiswa kelaparan mengular parah, asap mengepul dari dapur, dan papan "NASI HABIS, KOMPOR MACET!" jatuh ke lantai!',
  },
  {
    id: 'perpus',
    name: 'Perpustakaan Pusat',
    shortLabel: 'Perpustakaan Pusat',
    zoneCode: 'ZONA 04',
    emoji: '📚',
    status: 'normal',
    upcomingLabel: null,
    mapPos: { x: 190, y: 205 },
    pinPos: { x: 190, y: 92 },
    crowdCount: 162,
    description:
      'Zona AC paling dingin se-kampus! 20% mahasiswa beneran baca referensi jurnal, 30% rebutan stopkontak laptop, dan 50% sisanya tidur siang estetik berbantal tas ransel.',
    alertBubble: 'AC Perpustakaan mati total!',
  },
  {
    id: 'parkiran',
    name: 'Parkiran Mahasiswa',
    shortLabel: 'Parkiran Mahasiswa',
    zoneCode: 'ZONA 05',
    emoji: '🛵',
    status: 'normal',
    upcomingLabel: null,
    mapPos: { x: 508, y: 505 },
    pinPos: { x: 508, y: 416 },
    crowdCount: 248,
    description:
      'Arena main Tetris level dewa versi dunia nyata. Masuk bawa motor matic spion normal, pulang-pulang spion bisa menghadap masa depan saking rapetnya barisan parkir.',
    alertBubble: 'Parkiran terkunci 3 lapis!',
  },
  {
    id: 'ukm',
    name: 'Lapangan & Sekretariat UKM',
    shortLabel: 'Lapangan & UKM',
    zoneCode: 'ZONA 06',
    emoji: '🏀',
    status: 'normal',
    upcomingLabel: null,
    mapPos: { x: 812, y: 495 },
    pinPos: { x: 812, y: 412 },
    crowdCount: 208,
    description:
      'Markas mahasiswa kura-kura (kuliah-rapat-kuliah-rapat) sekaligus tongkrongan anak Teknik di gedung sebelah yang tas perkakasnya selalu sedia kabel HDMI 5 meter, obeng, dan lakban hitam.',
    alertBubble: 'Jadwal lapangan bentrok 3 UKM!',
  },
];

/**
 * 20 Dummy Warga Kampus Online di Peta (STEP 1 & STEP 2 Blueprint)
 */
export const ONLINE_CITIZENS = [
  { id: 'c-1', username: '@raka_utama', faculty: 'Ilmu Komputer', facultyId: 'ilkom', avatarId: 'hoodie', bg: '#FB7185', zoneId: 'gkb', x: 422, y: 256, status: 'Tolongin aku sebelum Pak Hendra masuk! 😭' },
  { id: 'c-2', username: '@doni_panik', faculty: 'Ilmu Komputer', facultyId: 'ilkom', avatarId: 'santai', bg: '#FED7AA', zoneId: 'gkb', x: 582, y: 252, status: 'Maaf Raka, kakiku kesangkut kabel!!' },
  { id: 'c-3', username: '@dina_teknik', faculty: 'Teknik', facultyId: 'teknik', avatarId: 'kacamata', bg: '#38BDF8', zoneId: 'gkb', x: 374, y: 174, status: 'Lagi bantu vote Opsi A!' },
  { id: 'c-4', username: '@bima_mesin', faculty: 'Teknik', facultyId: 'teknik', avatarId: 'topi', bg: '#FACC15', zoneId: 'gkb', x: 632, y: 186, status: 'Bawa kabel HDMI 5 meter dari bengkel!' },
  { id: 'c-5', username: '@fajar_FEB', faculty: 'Ekonomi & Bisnis', facultyId: 'feb', avatarId: 'headphone', bg: '#34D399', zoneId: 'kantin', x: 720, y: 266, status: 'Lagi tanya kunci serep ke Bu Kantin!' },
  { id: 'c-6', username: '@salsa_hukum', faculty: 'Hukum & Sosial', facultyId: 'hukum', avatarId: 'bob', bg: '#E9D5FF', zoneId: 'gkb', x: 472, y: 294, status: 'Siap nego Pak Hendra di depan pintu!' },
  { id: 'c-7', username: '@nadia_dkv', faculty: 'Seni & Desain', facultyId: 'fsrd', avatarId: 'bob', bg: '#FB7185', zoneId: 'perpus', x: 118, y: 274, status: 'Tim Opsi C! Pura-pura mati lampu 😂' },
  { id: 'c-8', username: '@reza_ti', faculty: 'Teknik', facultyId: 'teknik', avatarId: 'hoodie', bg: '#FACC15', zoneId: 'ukm', x: 724, y: 452, status: 'Anak Teknik siap lari ke GKB!' },
  { id: 'c-9', username: '@putri_fkip', faculty: 'Keguruan & Pendidikan', facultyId: 'fkip', avatarId: 'kacamata', bg: '#34D399', zoneId: 'perpus', x: 278, y: 266, status: 'Lagi bantu vote Opsi B!' },
  { id: 'c-10', username: '@kevin_code', faculty: 'Ilmu Komputer', facultyId: 'ilkom', avatarId: 'headphone', bg: '#38BDF8', zoneId: 'gerbang', x: 122, y: 474, status: 'Baru nyampe gerbang, ada rame apa nih?' },
  { id: 'c-11', username: '@siti_feb', faculty: 'Ekonomi & Bisnis', facultyId: 'feb', avatarId: 'bob', bg: '#FACC15', zoneId: 'kantin', x: 896, y: 280, status: 'Antre es teh sambil vote Opsi B!' },
  { id: 'c-12', username: '@gilang_hukum', faculty: 'Hukum & Sosial', facultyId: 'hukum', avatarId: 'topi', bg: '#FB7185', zoneId: 'parkiran', x: 422, y: 468, status: 'Lapor! Parkiran aman terkendali.' },
  { id: 'c-13', username: '@tasya_art', faculty: 'Seni & Desain', facultyId: 'fsrd', avatarId: 'headphone', bg: '#E9D5FF', zoneId: 'kantin', x: 742, y: 136, status: 'Kok dapur kantin mulai ngebul ya?' },
  { id: 'c-14', username: '@arif_elktro', faculty: 'Teknik', facultyId: 'teknik', avatarId: 'kacamata', bg: '#FED7AA', zoneId: 'ukm', x: 894, y: 446, status: 'MCB koridor jangan dijepret woy!' },
  { id: 'c-15', username: '@maya_edu', faculty: 'Keguruan & Pendidikan', facultyId: 'fkip', avatarId: 'santai', bg: '#34D399', zoneId: 'gerbang', x: 294, y: 552, status: 'Tadi lihat Pak Hendra lewat lorong!' },
  { id: 'c-16', username: '@dimas_cuan', faculty: 'Ekonomi & Bisnis', facultyId: 'feb', avatarId: 'topi', bg: '#FACC15', zoneId: 'parkiran', x: 598, y: 568, status: 'Lagi bantu vote Opsi B!' },
  { id: 'c-17', username: '@raka_fans', faculty: 'Seni & Desain', facultyId: 'fsrd', avatarId: 'hoodie', bg: '#E9D5FF', zoneId: 'gkb', x: 544, y: 298, status: 'Baru kirim semangat ke Raka!' },
  { id: 'c-18', username: '@vina_sosial', faculty: 'Hukum & Sosial', facultyId: 'hukum', avatarId: 'bob', bg: '#FB7185', zoneId: 'ukm', x: 760, y: 574, status: 'Abis nempel komentar di Mading!' },
  { id: 'c-19', username: '@yoga_if', faculty: 'Ilmu Komputer', facultyId: 'ilkom', avatarId: 'kacamata', bg: '#38BDF8', zoneId: 'perpus', x: 242, y: 132, status: 'Nugas sambil pantau voting live!' },
  { id: 'c-20', username: '@aldo_maba', faculty: 'Teknik', facultyId: 'teknik', avatarId: 'santai', bg: '#34D399', zoneId: 'parkiran', x: 392, y: 368, status: 'Nongkrong di Plaza Kampus!' },
];

/**
 * 3-Slide Kronologi Kejadian Video 1 (STEP 2 Blueprint — Cinematic Story Bridge)
 */
export const STORY_CHRONOLOGY_SLIDES = [
  {
    slideNumber: 1,
    timecode: '00:00 – 00:07 • VIDEO 1',
    badge: 'SLIDE 1 / 3 • INTRO',
    title: 'Pagi Tenang di Gerbang Kampus → Lantai 2 GKB',
    caption:
      'Pagi yang kelihatannya damai di Kampus Komen. Mahasiswa berjalan santai melewati gerbang, kamera meluncur cepat menembus jendela ruang kelas Lantai 2 Gedung Kuliah Bersama (GKB)... padahal 5 menit lagi bakal jadi zona perang!',
    quote: '"Pagi yang damai... padahal 5 menit lagi kelas ini jadi zona perang!"',
    accentBg: '#38BDF8',
    type: 'intro_campus',
  },
  {
    slideNumber: 2,
    timecode: '00:07 – 00:18 • VIDEO 1',
    badge: 'SLIDE 2 / 3 • PEMICU MASALAH',
    title: 'KRAK! Doni Tersandung Kabel Proyektor — "NO SIGNAL"',
    caption:
      'Saat Raka menyiapkan laptop untuk presentasi UAS, Doni berlari membawa tumpukan makalah sambil menoleh ke belakang. Kakinya menyangkut kabel proyektor! Port HDMI patah, remote terpental masuk kolong lemari terkunci, layar langsung biru "NO SIGNAL"!',
    quote: 'Raka: "Don, hati-hati kabel—" • Doni: "Waduh! Eh, eh— KRAK!"',
    accentBg: '#FB7185',
    imageUrl: `${import.meta.env.BASE_URL}assets/episode1-projector-crisis.jpg`,
    type: 'broken_cable',
  },
  {
    slideNumber: 3,
    timecode: '00:18 – 00:42 • VIDEO 1',
    badge: 'SLIDE 3 / 3 • KLIMAKS',
    title: 'Siluet Pak Hendra Tinggal 10 Langkah dari Pintu!',
    caption:
      'Duk... duk... duk... Suara sepatu pantofel Pak Hendra (Dosen Killer) bergema di lorong luar! Tepat saat gagang pintu mulai berputar, waktu membeku. Kalau presentasi gagal, satu kelompok ngulang semester depan!',
    quote: 'Raka: "Gawat! Aku nggak bisa mikir sendiri — tentuin langkahku sekarang!"',
    accentBg: '#FACC15',
    type: 'lecturer_door',
  },
];

export const EPISODE_1_SEED = {
  id: 'ep-1',
  number: 1,
  pillLabel: 'EPISODE 1 AKTIF',
  title: 'EPISODE 1: Kabel Proyektor Patah & Pak Hendra Sudah di Depan Pintu!',
  summary:
    'Doni tersandung kabel proyektor saat persiapan UAS di GKB Lantai 2; port HDMI patah, remote nyangkut di kolong lemari, dan layar "NO SIGNAL". Sementara Pak Hendra (Dosen Killer) tinggal 10 langkah dari pintu kelas!',
  crisisBuildingId: 'gkb',
  countdownLabel: '23j 59m',
  countdownSeconds: 23 * 3600 + 59 * 60 + 48,
  tiktokUrl: 'https://www.tiktok.com/@kampuskomen',
  totalVotes: 3840,
  targetVotes: 5000,
  initialTotalVotes: 3840,
  isCompleted: false,
  options: [
    {
      id: 'opt-a',
      code: 'A',
      title: 'Pinjam kabel cadangan ke anak Teknik di gedung sebelah',
      shortTag: 'Tim Opsi A',
      description:
        'Raka lari ke gedung sebelah; anak Teknik terkenal selalu sedia kabel HDMI 5 meter & obeng di tas perkakas!',
      iconName: 'Wrench',
      color: '#F97316',
      votes: 1498,
    },
    {
      id: 'opt-b',
      code: 'B',
      title: 'Minta bantuan penjaga kantin cari kunci & remote serep',
      shortTag: 'Tim Opsi B',
      description:
        'Turun cepat ke Kantin Kejujuran untuk meminjam gantungan kunci keramat & remote universal milik penjaga kantin.',
      iconName: 'KeyRound',
      color: '#34D399',
      votes: 1306,
    },
    {
      id: 'opt-c',
      code: 'C',
      title: 'Bikin drama pura-pura mati lampu biar kelas ditunda',
      shortTag: 'Tim Opsi C',
      description:
        'Suruh Doni menjepret sakelar MCB di koridor luar biar lantai 2 gelap gulita dan presentasi pindah minggu depan.',
      iconName: 'ZapOff',
      color: '#A855F7',
      votes: 1036,
    },
  ],
};

export const EPISODE_2_PRESET = {
  id: 'ep-2',
  number: 2,
  pillLabel: 'EPISODE 2 AKTIF',
  title: 'EPISODE 2: Nasi Kantin Habis, Kompor Macet & Antrean Mengular!',
  summary:
    'Baru saja Raka dan Doni lega merayakan kelas UAS yang selamat, tiba-tiba Kantin Kejujuran chaos parah! Asap mengepul dari dapur, antrean mengular, dan papan "NASI HABIS, KOMPOR MACET!" jatuh ke lantai.',
  crisisBuildingId: 'kantin',
  countdownLabel: '23j 59m',
  countdownSeconds: 23 * 3600 + 59 * 60 + 48,
  tiktokUrl: 'https://www.tiktok.com/@kampuskomen',
  totalVotes: 1620,
  targetVotes: 5000,
  initialTotalVotes: 1620,
  isCompleted: false,
  options: [
    {
      id: 'ep2-a',
      code: 'A',
      title: 'Anak Tata Boga & Teknik turun tangan benerin kompor darurat',
      shortTag: 'Tim Opsi A',
      description: 'Kolaborasi dua kubu memperbaiki regulator kompor dapur kantin dalam 5 menit.',
      iconName: 'Wrench',
      color: '#F97316',
      votes: 640,
    },
    {
      id: 'ep2-b',
      code: 'B',
      title: 'Patungan massal pesan nasi kotak satu angkatan',
      shortTag: 'Tim Opsi B',
      description: 'Kirim orderan darurat ke warung Padang depan gerbang biar semua kebagian makan siang.',
      iconName: 'KeyRound',
      color: '#34D399',
      votes: 580,
    },
    {
      id: 'ep2-c',
      code: 'C',
      title: 'Buka dapur darurat mi instan pakai ketel listrik kosan',
      shortTag: 'Tim Opsi C',
      description: 'Kumpulkan ketel listrik anak kos radius 200 meter buat masak mi instan massal!',
      iconName: 'ZapOff',
      color: '#A855F7',
      votes: 400,
    },
  ],
};

/**
 * 12 Komentar Mading Awal Realistis (STEP 1 Blueprint)
 */
export const INITIAL_MADING_NOTES = [
  { id: 'm-1', username: '@dina_teknik', facultyId: 'teknik', avatarId: 'kacamata', avatarBg: '#38BDF8', optionTag: 'Tim Opsi A', content: 'Anak Teknik selalu sedia kabel HDMI 5 meter di tas! Raka lari aja ke bengkel, kita lempar dari balkon! 🔧', likes: 284, likedByMe: false, isPinned: true, createdAt: '2 menit lalu', noteColor: '#FEF08A' },
  { id: 'm-2', username: '@nadia_dkv', facultyId: 'fsrd', avatarId: 'bob', avatarBg: '#FB7185', optionTag: 'Tim Opsi C', content: 'Opsi C plis!! Penasaran muka Raka pas ketahuan Satpam di dekat panel MCB lantai 2 😂⚡', likes: 241, likedByMe: false, isPinned: true, createdAt: '4 menit lalu', noteColor: '#FBCFE8' },
  { id: 'm-3', username: '@fajar_FEB', facultyId: 'feb', avatarId: 'headphone', avatarBg: '#34D399', optionTag: 'Tim Opsi B', content: 'Jangan remehin gantungan kunci keramat Bu Kantin, bahkan kunci masa depan ada di lacinya! 🔑', likes: 198, likedByMe: false, isPinned: false, createdAt: '7 menit lalu', noteColor: '#BAE6FD' },
  { id: 'm-4', username: '@salsa_hukum', facultyId: 'hukum', avatarId: 'bob', avatarBg: '#E9D5FF', optionTag: 'Tim Opsi A', content: 'Kubu Hukum siap tahan Pak Hendra di lorong pakai pertanyaan soal pasal silabus UAS biar Raka sempat lari!', likes: 176, likedByMe: false, isPinned: false, createdAt: '10 menit lalu', noteColor: '#A7F3D0' },
  { id: 'm-5', username: '@kevin_code', facultyId: 'ilkom', avatarId: 'headphone', avatarBg: '#38BDF8', optionTag: 'Tim Opsi A', content: 'Doni tolong banget tiap ada presentasi UAS duduk manis aja jangan lari-lari dekat kabel 😭💀', likes: 164, likedByMe: false, isPinned: false, createdAt: '13 menit lalu', noteColor: '#FEF08A' },
  { id: 'm-6', username: '@putri_fkip', facultyId: 'fkip', avatarId: 'kacamata', avatarBg: '#34D399', optionTag: 'Tim Opsi B', content: 'Sambil nunggu Raka ambil remote serep, tulis poin presentasi di papan tulis pakai spidol warna-warni ✨', likes: 138, likedByMe: false, isPinned: false, createdAt: '17 menit lalu', noteColor: '#A7F3D0' },
  { id: 'm-7', username: '@bima_mesin', facultyId: 'teknik', avatarId: 'topi', avatarBg: '#FACC15', optionTag: 'Tim Opsi A', content: 'SOLIDARITAS TEKNIK! Kalau Opsi A menang wajib ada adegan Raka sliding masuk kelas ya bang! 🔥', likes: 129, likedByMe: false, isPinned: false, createdAt: '21 menit lalu', noteColor: '#BAE6FD' },
  { id: 'm-8', username: '@siti_feb', facultyId: 'feb', avatarId: 'bob', avatarBg: '#FACC15', optionTag: 'Tim Opsi B', content: 'Sekalian ke kantin beli es teh buat Pak Hendra biar suasananya adem waktu masuk kelas 🧋', likes: 112, likedByMe: false, isPinned: false, createdAt: '25 menit lalu', noteColor: '#FBCFE8' },
  { id: 'm-9', username: '@gilang_hukum', facultyId: 'hukum', avatarId: 'topi', avatarBg: '#FB7185', optionTag: 'Tim Opsi C', content: 'Secara hukum fisika kalau lampu mati Pak Hendra nggak bisa lihat layar biru NO SIGNAL kan? 🧠', likes: 97, likedByMe: false, isPinned: false, createdAt: '31 menit lalu', noteColor: '#FEF08A' },
  { id: 'm-10', username: '@tasya_art', facultyId: 'fsrd', avatarId: 'headphone', avatarBg: '#E9D5FF', optionTag: 'Tim Opsi B', content: 'Salfok sama Kantin Kejujuran di peta ada tulisan Episode 2 Segera... fiks besok drama makan siang!', likes: 85, likedByMe: false, isPinned: false, createdAt: '37 menit lalu', noteColor: '#BAE6FD' },
  { id: 'm-11', username: '@yoga_if', facultyId: 'ilkom', avatarId: 'kacamata', avatarBg: '#38BDF8', optionTag: 'Tim Opsi A', content: 'Ayo anak Ilmu Komputer jangan mau kalah sama Teknik di klasemen fakultas!! Gas vote! 💻🚀', likes: 74, likedByMe: false, isPinned: false, createdAt: '44 menit lalu', noteColor: '#A7F3D0' },
  { id: 'm-12', username: '@maya_edu', facultyId: 'fkip', avatarId: 'santai', avatarBg: '#34D399', optionTag: 'Tim Opsi B', content: 'Relate banget suara sepatu pantofel dosen killer di lorong bikin deg-degan sekelas 😭', likes: 63, likedByMe: false, isPinned: false, createdAt: '52 menit lalu', noteColor: '#FBCFE8' },
];

/**
 * Simulasi Live Activity Ticker (STEP 5 Blueprint)
 * Akan digabungkan real-time dengan aktivitas nyata user di CampusContext!
 */
export const INITIAL_LIVE_ACTIVITIES = [
  { id: 'act-1', username: '@dina_Teknik', facultyId: 'teknik', text: 'baru saja memilih Opsi A!', type: 'vote', time: 'Baru saja' },
  { id: 'act-2', username: '@fajar_FEB', facultyId: 'feb', text: 'menempel pesan di Mading!', type: 'mading', time: '5 dtk lalu' },
  { id: 'act-3', username: '@kevin_code', facultyId: 'ilkom', text: 'mengirim semangat (+1 Dukungan) ke Raka!', type: 'boost', time: '12 dtk lalu' },
  { id: 'act-4', username: '@nadia_dkv', facultyId: 'fsrd', text: 'baru saja memilih Opsi C!', type: 'vote', time: '18 dtk lalu' },
  { id: 'act-5', username: '@salsa_hukum', facultyId: 'hukum', text: 'menempel strategi di Mading!', type: 'mading', time: '24 dtk lalu' },
  { id: 'act-6', username: '@bima_mesin', facultyId: 'teknik', text: 'mengirim semangat (+1 Dukungan) ke Raka!', type: 'boost', time: '31 dtk lalu' },
  { id: 'act-7', username: '@putri_fkip', facultyId: 'fkip', text: 'baru saja memilih Opsi B!', type: 'vote', time: '39 dtk lalu' },
  { id: 'act-8', username: '@siti_feb', facultyId: 'feb', text: 'menyukai sticky note di Mading!', type: 'like', time: '45 dtk lalu' },
];

export const dataService = {
  loadKtm() {
    try {
      const raw = window.localStorage.getItem(KTM_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  saveKtm(ktm) {
    try {
      if (!ktm) window.localStorage.removeItem(KTM_STORAGE_KEY);
      else window.localStorage.setItem(KTM_STORAGE_KEY, JSON.stringify(ktm));
    } catch (err) {
      console.warn('[dataService] Failed to save KTM:', err);
    }
  },

  loadState() {
    try {
      const savedKtm = this.loadKtm();
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 1) {
          return {
            ...parsed,
            userKtm: parsed.userKtm || savedKtm,
          };
        }
      }
    } catch (err) {
      console.warn('[dataService] Failed to load state:', err);
    }

    const fresh = {
      version: 1,
      userKtm: this.loadKtm(),
      activeEpisode: EPISODE_1_SEED,
      buildings: INITIAL_BUILDINGS,
      userVotes: {}, // { [episodeId]: { optionId, code, title } }
      madingList: INITIAL_MADING_NOTES,
      facultyScores: INITIAL_FACULTY_SCORES,
      totalRegistered: 4892,
    };
    this.saveState(fresh);
    return fresh;
  },

  saveState(snapshot) {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...snapshot, version: 1 })
      );
      if (snapshot.userKtm !== undefined) {
        this.saveKtm(snapshot.userKtm);
      }
    } catch (err) {
      console.warn('[dataService] Failed to persist state:', err);
    }
  },

  generateNim() {
    const fourDigits = Math.floor(1000 + Math.random() * 9000);
    return `2026-KK-${fourDigits}`;
  },

  resetAll() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(KTM_STORAGE_KEY);
    } catch {}
    return this.loadState();
  },
};
