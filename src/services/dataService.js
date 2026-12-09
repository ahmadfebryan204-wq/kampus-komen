/**
 * src/services/dataService.js
 * Layer data produksi bersih (0 dummy vote, 0 notifikasi palsu) untuk peluncuran publik
 * serial animasi interaktif Kampus Komen di TikTok & YouTube.
 * Siap migrasi ke Supabase Realtime kapan saja tanpa ubah komponen UI.
 */

import { SUPABASE_CONFIG, isSupabaseConfigured } from '../lib/supabaseClient';

const LEGACY_STORAGE_KEY = 'kampus_komen_bp_v1';
const STORAGE_KEY = 'kampus_komen_live_v2';
const KTM_STORAGE_KEY = 'kampus_komen_ktm_v2';

export { SUPABASE_CONFIG, isSupabaseConfigured };

export const FACULTIES = [
  {
    id: 'teknik',
    name: 'Teknik',
    shortName: 'Teknik',
    color: '#F97316',
    lightBg: '#FFEDD5',
    badgeText: '#FFFFFF',
    icon: '⚙️',
    motto: 'Solidaritas & Kabel Cadangan!',
    initialVotes: 0,
  },
  {
    id: 'ilkom',
    name: 'Ilmu Komputer',
    shortName: 'Ilmu Komputer',
    color: '#2563EB',
    lightBg: '#DBEAFE',
    badgeText: '#FFFFFF',
    icon: '💻',
    motto: 'Anti Panik Layar No Signal!',
    initialVotes: 0,
  },
  {
    id: 'feb',
    name: 'Ekonomi & Bisnis',
    shortName: 'Ekonomi & Bisnis',
    color: '#EAB308',
    lightBg: '#FEF9C3',
    badgeText: '#1E293B',
    icon: '📈',
    motto: 'Cuan & Diplomasi Kantin!',
    initialVotes: 0,
  },
  {
    id: 'fkip',
    name: 'Keguruan & Pendidikan',
    shortName: 'Keguruan & Pendidikan',
    color: '#10B981',
    lightBg: '#D1FAE5',
    badgeText: '#FFFFFF',
    icon: '📚',
    motto: 'Sabar Menghadapi Dosen Killer!',
    initialVotes: 0,
  },
  {
    id: 'fsrd',
    name: 'Seni & Desain',
    shortName: 'Seni & Desain',
    color: '#9333EA',
    lightBg: '#F3E8FF',
    badgeText: '#FFFFFF',
    icon: '🎨',
    motto: 'Estetik Walau Begadang UAS!',
    initialVotes: 0,
  },
  {
    id: 'hukum',
    name: 'Hukum & Sosial',
    shortName: 'Hukum & Sosial',
    color: '#EF4444',
    lightBg: '#FEE2E2',
    badgeText: '#FFFFFF',
    icon: '⚖️',
    motto: 'Siap Nego Pak Hendra!',
    initialVotes: 0,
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
  FACULTIES.map((f) => [f.id, 0])
);

/**
 * Menghitung Pangkat Kontribusi dinamis:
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
      progress: 100,
      hint: 'Pangkat tertinggi tercapai! Kamu warga teladan Kampus Komen.',
    };
  }
  if (hasVoted) {
    return {
      level: 2,
      label: 'Penyelamat Presentasi',
      emoji: '⚡',
      bgHex: '#38BDF8',
      progress: 66,
      hint: 'Tulis 1 saran di Mading Kampus untuk naik ke pangkat Aktivis Kampus Elite!',
    };
  }
  return {
    level: 1,
    label: 'Maba Nyasar',
    emoji: '🌱',
    bgHex: '#FACC15',
    progress: 33,
    hint: 'Ikut voting solusi Episode 1 untuk naik ke pangkat Penyelamat Presentasi!',
  };
}

/**
 * 6 Gedung / Zona Kampus (Koordinat ruang SVG 1000 x 660) — tanpa angka pengunjung palsu!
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
    crowdCount: 0,
    description:
      'Lokasi pembuka Episode 1! Pagi terlihat damai sambil dengar burung berkicau, tempat mahasiswa menyapa Pak Bambang Satpam sebelum masuk kampus.',
    alertBubble: 'Pos Satpam & Gerbang Utama',
  },
  {
    id: 'gkb',
    name: 'Gedung Kuliah Bersama (GKB)',
    shortLabel: 'Gedung GKB (Lt. 2)',
    zoneCode: 'ZONA 02',
    emoji: '🏛️',
    status: 'active_crisis',
    upcomingLabel: null,
    mapPos: { x: 500, y: 185 },
    pinPos: { x: 500, y: 66 },
    crowdCount: 0,
    description:
      'Gedung paling ikonik yang lift-nya selalu penuh tepat pukul 07.59. Lantai 2 hari ini berubah menjadi zona darurat presentasi UAS gara-gara ulah Doni yang ceroboh!',
    alertBubble: 'DARURAT! Kabel Proyektor Patah!',
    crisisSummary:
      'Doni tersandung kabel proyektor saat persiapan presentasi UAS bersama Raka! Ujung port HDMI patah, remote terpental masuk kolong lemari terkunci, layar langsung biru "NO SIGNAL", sementara Pak Hendra (Dosen Killer) sudah di depan pintu kelas!',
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
    crowdCount: 0,
    description:
      'Markas besar es teh jumbo, bakso hangat, dan gosip satu angkatan. Bu Sari terkenal punya gantungan kunci serep keramat + remote universal di laci rahasia.',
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
    crowdCount: 0,
    description:
      'Zona AC paling dingin se-kampus! 20% mahasiswa beneran baca referensi jurnal, 30% rebutan stopkontak laptop, dan 50% sisanya istirahat berbantal tas ransel.',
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
    crowdCount: 0,
    description:
      'Arena main Tetris level dewa versi dunia nyata. Masuk bawa motor matic spion normal, pulang-pulang spion bisa menghadap masa depan saking rapatnya barisan parkir.',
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
    crowdCount: 0,
    description:
      'Markas mahasiswa aktif organisasi sekaligus tongkrongan Dina & anak Teknik di gedung sebelah yang tas perkakasnya selalu sedia kabel HDMI 5 meter dan obeng darurat.',
    alertBubble: 'Jadwal lapangan bentrok 3 UKM!',
  },
];

/**
 * Daftar warga online awal kosong (0 akun palsu!).
 * Hanya avatar mahasiswa sungguhan yang mendaftar KTM yang akan muncul sebagai warga di peta.
 */
export const ONLINE_CITIZENS = [];

/**
 * 3-Slide Kronologi Kejadian Video Episode 1 (TikTok & YouTube)
 */
export const STORY_CHRONOLOGY_SLIDES = [
  {
    slideNumber: 1,
    timecode: 'BAGIAN 1 • EPISODE 1',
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
    timecode: 'BAGIAN 2 • EPISODE 1',
    badge: 'SLIDE 2 / 3 • PEMICU MASALAH',
    title: 'KRAK! Doni Tersandung Kabel Proyektor — "NO SIGNAL"',
    caption:
      'Saat Raka menyiapkan laptop untuk presentasi UAS, Doni berlari membawa tumpukan makalah sambil menoleh ke belakang. Kakinya menyangkut kabel proyektor! Port HDMI patah, remote terpental masuk kolong lemari terkunci, layar langsung biru "NO SIGNAL"!',
    quote: 'Raka: "Don, awas kabel proyektornya! Yaaah, patah!!"',
    accentBg: '#FB7185',
    imageUrl: `${import.meta.env.BASE_URL}assets/episode1-projector-crisis.jpg`,
    type: 'broken_cable',
  },
  {
    slideNumber: 3,
    timecode: 'BAGIAN 3 • EPISODE 1',
    badge: 'SLIDE 3 / 3 • KLIMAKS',
    title: 'Siluet Pak Hendra Sudah Memutar Gagang Pintu!',
    caption:
      'Duk... duk... duk... Dari balik pintu kaca buram, siluet Pak Hendra (Dosen Killer) memutar gagang pintu! Waktu langsung Raka bekukan — kalau presentasi gagal, satu kelompok mengulang semester depan!',
    quote: 'Raka: "STOP! Waktu terpaksa aku bekukan — tentukan langkahku sekarang!"',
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
    'Doni tersandung kabel proyektor saat persiapan UAS di GKB Lantai 2; port HDMI patah, remote nyangkut di kolong lemari terkunci, dan layar biru "NO SIGNAL". Sementara Pak Hendra (Dosen Killer) sudah di depan pintu kelas!',
  crisisBuildingId: 'gkb',
  countdownLabel: '23j 59m',
  countdownSeconds: 23 * 3600 + 59 * 60 + 48,
  tiktokUrl: 'https://www.tiktok.com/@kampuskomen',
  youtubeUrl: 'https://www.youtube.com/@kampuskomen',
  totalVotes: 0,
  targetVotes: 5000,
  initialTotalVotes: 0,
  isCompleted: false,
  options: [
    {
      id: 'opt-a',
      code: 'A',
      title: 'Pinjam kabel cadangan ke anak Teknik di gedung sebelah',
      shortTag: 'Tim Opsi A',
      description:
        'Raka lari ke gedung sebelah; Dina anak Teknik selalu sedia kabel HDMI 5 meter & obeng darurat di tas perkakas!',
      iconName: 'Wrench',
      color: '#F97316',
      votes: 0,
    },
    {
      id: 'opt-b',
      code: 'B',
      title: 'Minta bantuan Bu Sari Kantin cari kunci & remote serep',
      shortTag: 'Tim Opsi B',
      description:
        'Turun cepat ke Kantin Kejujuran untuk meminjam gantungan kunci serep keramat & remote sakti milik Bu Sari.',
      iconName: 'KeyRound',
      color: '#34D399',
      votes: 0,
    },
    {
      id: 'opt-c',
      code: 'C',
      title: 'Bikin drama pura-pura mati lampu biar kelas ditunda',
      shortTag: 'Tim Opsi C',
      description:
        'Suruh Doni mengendap-endap menjepret panel MCB di koridor luar biar kelas ditunda (awas senter Pak Bambang Satpam!).',
      iconName: 'ZapOff',
      color: '#A855F7',
      votes: 0,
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
  youtubeUrl: 'https://www.youtube.com/@kampuskomen',
  totalVotes: 0,
  targetVotes: 5000,
  initialTotalVotes: 0,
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
      votes: 0,
    },
    {
      id: 'ep2-b',
      code: 'B',
      title: 'Patungan massal pesan nasi kotak satu angkatan',
      shortTag: 'Tim Opsi B',
      description: 'Kirim orderan darurat ke warung Padang depan gerbang biar semua kebagian makan siang.',
      iconName: 'KeyRound',
      color: '#34D399',
      votes: 0,
    },
    {
      id: 'ep2-c',
      code: 'C',
      title: 'Buka dapur darurat mi instan pakai ketel listrik kosan',
      shortTag: 'Tim Opsi C',
      description: 'Kumpulkan ketel listrik anak kos radius 200 meter buat masak mi instan massal!',
      iconName: 'ZapOff',
      color: '#A855F7',
      votes: 0,
    },
  ],
};

/**
 * Mading & Live Activity dimulai murni dari kosong (0 komentar/notifikasi palsu!)
 */
export const INITIAL_MADING_NOTES = [];
export const INITIAL_LIVE_ACTIVITIES = [];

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
      // Hapus cache prototipe lama (v1) yang berisi angka dummy 3.840 suara
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      window.localStorage.removeItem('kampus_komen_ktm_v1');

      const savedKtm = this.loadKtm();
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 2) {
          return {
            ...parsed,
            userKtm: parsed.userKtm || savedKtm,
            liveActivities: Array.isArray(parsed.liveActivities)
              ? parsed.liveActivities
              : [],
          };
        }
      }
    } catch (err) {
      console.warn('[dataService] Failed to load state:', err);
    }

    const fresh = {
      version: 2,
      userKtm: this.loadKtm(),
      activeEpisode: EPISODE_1_SEED,
      buildings: INITIAL_BUILDINGS,
      userVotes: {},
      madingList: INITIAL_MADING_NOTES,
      liveActivities: INITIAL_LIVE_ACTIVITIES,
      facultyScores: INITIAL_FACULTY_SCORES,
      totalRegistered: 0,
    };
    this.saveState(fresh);
    return fresh;
  },

  saveState(snapshot) {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ ...snapshot, version: 2 })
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
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem('kampus_komen_ktm_v1');
      window.localStorage.removeItem(KTM_STORAGE_KEY);
    } catch {}
    return this.loadState();
  },
};
