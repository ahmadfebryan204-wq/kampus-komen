/**
 * src/services/dataService.js
 * Layer data produksi real-time lintas device (Supabase Postgres + Realtime + fallback localStorage)
 * untuk serial animasi interaktif Kampus Komen di TikTok & YouTube.
 */

import {
  supabase,
  SUPABASE_CONFIG,
  isSupabaseConfigured,
} from '../lib/supabaseClient';

const LEGACY_STORAGE_KEYS = ['kampus_komen_bp_v1', 'kampus_komen_live_v2'];
const STORAGE_KEY = 'kampus_komen_live_v3';
const KTM_STORAGE_KEY = 'kampus_komen_ktm_v2';
const DEVICE_ID_KEY = 'kampus_komen_device_id_v1';
const LIKED_NOTES_KEY = 'kampus_komen_liked_notes_v3';

let memoryDeviceId = null;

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
    hint: 'Ikut voting solusi Episode aktif untuk naik ke pangkat Penyelamat Presentasi!',
  };
}

/**
 * 6 Gedung / Zona Kampus (Koordinat ruang SVG 1000 x 660) — murni tanpa angka pengunjung palsu!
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

export const ONLINE_CITIZENS = [];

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
  cycleId: 1,
  pillLabel: 'EPISODE 1 AKTIF',
  title: 'EPISODE 1: Kabel Proyektor Patah & Pak Hendra Sudah di Depan Pintu!',
  summary:
    'Doni tersandung kabel proyektor saat persiapan UAS di GKB Lantai 2; port HDMI patah, remote nyangkut di kolong lemari terkunci, dan layar biru "NO SIGNAL". Sementara Pak Hendra (Dosen Killer) sudah di depan pintu kelas!',
  crisisBuildingId: 'gkb',
  tiktokUrl: 'https://www.tiktok.com/@kampuskomen',
  youtubeUrl: 'https://www.youtube.com/@kampuskomen',
  totalVotes: 0,
  targetVotes: 5000,
  initialTotalVotes: 0,
  isCompleted: false,
  endsAt: null,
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
  cycleId: 1,
  pillLabel: 'EPISODE 2 AKTIF',
  title: 'EPISODE 2: Nasi Kantin Habis, Kompor Macet & Antrean Mengular!',
  summary:
    'Baru saja Raka dan Doni lega merayakan kelas UAS yang selamat, tiba-tiba Kantin Kejujuran chaos parah! Asap mengepul dari dapur, antrean mengular, dan papan "NASI HABIS, KOMPOR MACET!" jatuh ke lantai.',
  crisisBuildingId: 'kantin',
  tiktokUrl: 'https://www.tiktok.com/@kampuskomen',
  youtubeUrl: 'https://www.youtube.com/@kampuskomen',
  totalVotes: 0,
  targetVotes: 5000,
  initialTotalVotes: 0,
  isCompleted: false,
  endsAt: null,
  options: [
    {
      id: 'ep2-a',
      code: 'A',
      title: 'Anak Tata Boga & Teknik turun tangan benerin kompor darurat',
      shortTag: 'Tim Opsi A',
      description:
        'Kolaborasi dua kubu memperbaiki regulator kompor dapur kantin dalam 5 menit.',
      iconName: 'Wrench',
      color: '#F97316',
      votes: 0,
    },
    {
      id: 'ep2-b',
      code: 'B',
      title: 'Patungan massal pesan nasi kotak satu angkatan',
      shortTag: 'Tim Opsi B',
      description:
        'Kirim orderan darurat ke warung Padang depan gerbang biar semua kebagian makan siang.',
      iconName: 'KeyRound',
      color: '#34D399',
      votes: 0,
    },
    {
      id: 'ep2-c',
      code: 'C',
      title: 'Buka dapur darurat mi instan pakai ketel listrik kosan',
      shortTag: 'Tim Opsi C',
      description:
        'Kumpulkan ketel listrik anak kos radius 200 meter buat masak mi instan massal!',
      iconName: 'ZapOff',
      color: '#A855F7',
      votes: 0,
    },
  ],
};

export const INITIAL_MADING_NOTES = [];
export const INITIAL_LIVE_ACTIVITIES = [];
export const DEFAULT_EPISODE_DURATION_MINUTES = 4320; // 3 Hari (72 Jam)

/**
 * Menghitung sisa detik dari timestamp absolut `endsAt` (ISO string).
 * Tidak pernah mereset waktu saat reload atau pindah ke halaman `/admin`.
 */
export function computeRemainingSeconds(endsAt) {
  if (!endsAt) return DEFAULT_EPISODE_DURATION_MINUTES * 60;
  const targetMs = new Date(endsAt).getTime();
  if (!Number.isFinite(targetMs)) return DEFAULT_EPISODE_DURATION_MINUTES * 60;
  return Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
}

export function formatRelativeTimeId(isoString) {
  if (!isoString) return 'Baru saja';
  const ts = new Date(isoString).getTime();
  if (!Number.isFinite(ts)) return String(isoString);
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Baru saja';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} mnt lalu`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} jam lalu`;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(ts));
}

export function buildBuildingsForEpisode(episode) {
  const epNum = episode?.number || 1;
  const crisisId = episode?.crisisBuildingId || 'gkb';
  return INITIAL_BUILDINGS.map((b) => ({
    ...b,
    status: b.id === crisisId ? 'active_crisis' : 'normal',
    upcomingLabel:
      epNum === 1 && crisisId !== 'kantin' && b.id === 'kantin'
        ? 'Episode 2: Segera'
        : null,
  }));
}

export function normalizeFacultyScores(rawScores) {
  const base = { ...INITIAL_FACULTY_SCORES };
  if (rawScores && typeof rawScores === 'object') {
    for (const fac of FACULTIES) {
      base[fac.id] = Math.max(0, Number(rawScores[fac.id] ?? 0));
    }
  }
  return base;
}

export function normalizeEpisodeRow(row) {
  if (!row) return null;
  const seed = row.episode_number === 2 ? EPISODE_2_PRESET : EPISODE_1_SEED;
  const rawOptions = Array.isArray(row.options) ? row.options : seed.options;
  const options = rawOptions.map((opt, idx) => {
    const fallbackOpt = seed.options[idx] || seed.options[0];
    return {
      ...fallbackOpt,
      ...opt,
      votes: Math.max(0, Number(opt.votes ?? 0)),
    };
  });

  return {
    id: row.id || seed.id,
    number: Number(row.episode_number ?? seed.number),
    cycleId: Number(row.cycle_id ?? 1),
    pillLabel: row.pill_label || seed.pillLabel,
    title: row.title || seed.title,
    summary: row.summary || seed.summary,
    crisisBuildingId: row.crisis_building_id || seed.crisisBuildingId,
    tiktokUrl: row.tiktok_url || seed.tiktokUrl,
    youtubeUrl: row.youtube_url || seed.youtubeUrl,
    totalVotes: Math.max(0, Number(row.total_votes ?? 0)),
    targetVotes: Math.max(100, Number(row.target_votes ?? 5000)),
    initialTotalVotes: 0,
    isCompleted: Boolean(row.is_completed),
    isActive: Boolean(row.is_active),
    durationMinutes: Math.max(
      1,
      Number(row.duration_minutes ?? DEFAULT_EPISODE_DURATION_MINUTES)
    ),
    endsAt: row.ends_at || null,
    options,
    facultyScores: normalizeFacultyScores(row.faculty_scores),
  };
}

export function normalizePublishedResultRow(row) {
  if (!row) return null;
  const publishedIso = row.published_at || row.updated_at || null;
  return {
    episodeId: row.episode_id,
    episodeNumber: Number(row.episode_number ?? 1),
    pillLabel:
      row.pill_label || `HASIL RESMI EPISODE ${row.episode_number ?? 1}`,
    title: row.title || '',
    crisisBuildingId: row.crisis_building_id || 'gkb',
    totalVotes: Math.max(0, Number(row.total_votes ?? 0)),
    targetVotes: Math.max(100, Number(row.target_votes ?? 5000)),
    winnerOption: row.winner_option || {},
    options: Array.isArray(row.options) ? row.options : [],
    topFaculty: row.top_faculty || {},
    facultyScores: normalizeFacultyScores(row.faculty_scores),
    pinnedNotes: Array.isArray(row.pinned_notes) ? row.pinned_notes : [],
    tiktokUrl: row.tiktok_url || 'https://www.tiktok.com/@kampuskomen',
    youtubeUrl: row.youtube_url || 'https://www.youtube.com/@kampuskomen',
    isPublished: Boolean(row.is_published),
    publishedAt: publishedIso,
    publishedAtLabel: publishedIso
      ? new Intl.DateTimeFormat('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }).format(new Date(publishedIso))
      : 'Baru saja',
  };
}

export function buildLocalPublishedResultSnapshot(
  episode,
  facultyScores = INITIAL_FACULTY_SCORES,
  madingList = []
) {
  const optSum = (episode.options || []).reduce(
    (s, o) => s + Number(o.votes || 0),
    0
  );
  const enrichedOptions = (episode.options || []).map((o) => ({
    ...o,
    votes: Number(o.votes || 0),
    pct:
      optSum > 0
        ? Math.round((Number(o.votes || 0) / optSum) * 1000) / 10
        : 0,
  }));
  const winnerOption =
    [...enrichedOptions].sort((a, b) => b.votes - a.votes)[0] || {};

  const facScored = FACULTIES.map((f) => ({
    id: f.id,
    name: f.name,
    icon: f.icon,
    color: f.color,
    score: Number(facultyScores?.[f.id] ?? 0),
  })).sort((a, b) => b.score - a.score);
  const facSum = facScored.reduce((s, f) => s + f.score, 0);
  const topFacRaw = facScored[0] || FACULTIES[0];
  const topFaculty = {
    ...topFacRaw,
    pct: facSum > 0 ? Math.round((topFacRaw.score / facSum) * 1000) / 10 : 0,
  };

  const pinnedNotes = [...madingList]
    .sort((a, b) => Number(b.isPinned) - Number(a.isPinned) || b.likes - a.likes)
    .slice(0, 3);

  const nowIso = new Date().toISOString();
  return normalizePublishedResultRow({
    episode_id: episode.id,
    episode_number: episode.number,
    pill_label: `HASIL RESMI EPISODE ${episode.number}`,
    title: episode.title,
    crisis_building_id: episode.crisisBuildingId,
    total_votes: episode.totalVotes,
    target_votes: episode.targetVotes,
    winner_option: winnerOption,
    options: enrichedOptions,
    top_faculty: topFaculty,
    faculty_scores: facultyScores,
    pinned_notes: pinnedNotes,
    tiktok_url: episode.tiktokUrl,
    youtube_url: episode.youtubeUrl,
    is_published: true,
    published_at: nowIso,
  });
}

export function normalizeStudentRow(row) {
  if (!row) return null;
  return {
    nim: row.nim,
    username: row.username,
    facultyId: row.faculty_id,
    avatarId: row.avatar_id || 'kacamata',
    avatarBg: row.avatar_bg || '#38BDF8',
    joinedAt:
      row.joined_at_label ||
      new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(new Date(row.created_at || Date.now())),
    votesCount: Math.max(0, Number(row.votes_count ?? 0)),
    postsCount: Math.max(0, Number(row.posts_count ?? 0)),
    boostsCount: Math.max(0, Number(row.boosts_count ?? 0)),
  };
}

export function normalizeMadingRow(row, likedMap = {}) {
  if (!row) return null;
  return {
    id: row.id,
    episodeId: row.episode_id,
    cycleId: Number(row.cycle_id ?? 1),
    username: row.username,
    facultyId: row.faculty_id,
    avatarId: row.avatar_id || 'kacamata',
    avatarBg: row.avatar_bg || '#38BDF8',
    optionTag: row.option_tag || 'Warga Kampus',
    content: row.content,
    likes: Math.max(0, Number(row.likes ?? 0)),
    likedByMe: Boolean(likedMap[row.id]),
    isPinned: Boolean(row.is_pinned),
    isDeleted: Boolean(row.is_deleted),
    createdAt: formatRelativeTimeId(row.created_at),
    createdAtIso: row.created_at,
    noteColor: row.note_color || '#FEF08A',
  };
}

export function normalizeActivityRow(row) {
  if (!row) return null;
  const createdMs = row.created_at ? new Date(row.created_at).getTime() : 0;
  const isFresh =
    Number.isFinite(createdMs) && Date.now() - createdMs < 90_000;
  return {
    id: row.id,
    episodeId: row.episode_id,
    cycleId: Number(row.cycle_id ?? 1),
    username: row.username,
    facultyId: row.faculty_id,
    text: row.text,
    type: row.type || 'vote',
    time: formatRelativeTimeId(row.created_at),
    createdAtIso: row.created_at,
    isRealUser: isFresh,
  };
}

const CAMPUS_CITIZEN_SPOTS = [
  { zoneId: 'gkb', x: 438, y: 262 },
  { zoneId: 'gkb', x: 562, y: 262 },
  { zoneId: 'kantin', x: 760, y: 274 },
  { zoneId: 'perpus', x: 224, y: 272 },
  { zoneId: 'ukm', x: 748, y: 422 },
  { zoneId: 'gerbang', x: 248, y: 444 },
  { zoneId: 'parkiran', x: 462, y: 432 },
  { zoneId: 'gkb', x: 416, y: 332 },
  { zoneId: 'gkb', x: 584, y: 332 },
  { zoneId: 'kantin', x: 856, y: 276 },
  { zoneId: 'perpus', x: 146, y: 274 },
  { zoneId: 'ukm', x: 866, y: 424 },
  { zoneId: 'parkiran', x: 562, y: 432 },
  { zoneId: 'gerbang', x: 152, y: 438 },
  { zoneId: 'gkb', x: 472, y: 288 },
  { zoneId: 'gkb', x: 530, y: 288 },
];

export function mapStudentsToCitizens(studentRows = [], selfDeviceId = null) {
  if (!Array.isArray(studentRows) || studentRows.length === 0) return [];
  return studentRows
    .filter((row) => row && row.device_id !== selfDeviceId)
    .slice(0, 18)
    .map((row, idx) => {
      const spot = CAMPUS_CITIZEN_SPOTS[idx % CAMPUS_CITIZEN_SPOTS.length];
      const fac =
        FACULTIES.find((f) => f.id === row.faculty_id) || FACULTIES[0];
      return {
        id: `citizen-${row.nim}`,
        username: row.username,
        faculty: fac.shortName,
        avatarId: row.avatar_id || 'kacamata',
        bg: row.avatar_bg || '#38BDF8',
        zoneId: spot.zoneId,
        x: spot.x,
        y: spot.y,
        status: `NIM ${row.nim} • ${row.votes_count || 0} Vote`,
        isSelf: false,
      };
    });
}

export const dataService = {
  getOrCreateDeviceId() {
    if (memoryDeviceId) return memoryDeviceId;
    try {
      const existing = window.localStorage.getItem(DEVICE_ID_KEY);
      if (existing && existing.trim()) {
        memoryDeviceId = existing.trim();
        return memoryDeviceId;
      }
    } catch {
      // Fallback for private/in-app browser WebView restrictions
    }

    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `kk-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;

    memoryDeviceId = generated;
    try {
      window.localStorage.setItem(DEVICE_ID_KEY, generated);
    } catch {}
    return generated;
  },

  loadLikedNotes() {
    try {
      const raw = window.localStorage.getItem(LIKED_NOTES_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  },

  saveLikedNotes(likedMap) {
    try {
      window.localStorage.setItem(
        LIKED_NOTES_KEY,
        JSON.stringify(likedMap || {})
      );
    } catch {}
  },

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
      for (const oldKey of LEGACY_STORAGE_KEYS) {
        window.localStorage.removeItem(oldKey);
      }
      window.localStorage.removeItem('kampus_komen_ktm_v1');

      const savedKtm = this.loadKtm();
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 3 && parsed.activeEpisode) {
          const ensuredEndsAt =
            parsed.activeEpisode.endsAt ||
            new Date(
              Date.now() + DEFAULT_EPISODE_DURATION_MINUTES * 60 * 1000
            ).toISOString();
          return {
            ...parsed,
            activeEpisode: {
              ...parsed.activeEpisode,
              durationMinutes:
                parsed.activeEpisode.durationMinutes ||
                DEFAULT_EPISODE_DURATION_MINUTES,
              endsAt: ensuredEndsAt,
            },
            buildings: buildBuildingsForEpisode(parsed.activeEpisode),
            userKtm: parsed.userKtm || savedKtm,
            liveActivities: Array.isArray(parsed.liveActivities)
              ? parsed.liveActivities
              : [],
            remoteCitizens: Array.isArray(parsed.remoteCitizens)
              ? parsed.remoteCitizens
              : [],
            publishedResults: Array.isArray(parsed.publishedResults)
              ? parsed.publishedResults
              : [],
          };
        }
      }
    } catch (err) {
      console.warn('[dataService] Failed to load state:', err);
    }

    const defaultEndsAt = new Date(
      Date.now() + DEFAULT_EPISODE_DURATION_MINUTES * 60 * 1000
    ).toISOString();
    const initialEp = {
      ...EPISODE_1_SEED,
      durationMinutes: DEFAULT_EPISODE_DURATION_MINUTES,
      endsAt: defaultEndsAt,
    };

    const fresh = {
      version: 3,
      userKtm: this.loadKtm(),
      activeEpisode: initialEp,
      buildings: buildBuildingsForEpisode(initialEp),
      userVotes: {},
      madingList: INITIAL_MADING_NOTES,
      liveActivities: INITIAL_LIVE_ACTIVITIES,
      remoteCitizens: [],
      publishedResults: [],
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
        JSON.stringify({ ...snapshot, version: 3 })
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
      for (const oldKey of LEGACY_STORAGE_KEYS) {
        window.localStorage.removeItem(oldKey);
      }
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem('kampus_komen_ktm_v1');
      window.localStorage.removeItem(KTM_STORAGE_KEY);
      window.localStorage.removeItem(LIKED_NOTES_KEY);
    } catch {}
    return this.loadState();
  },

  // =========================================================
  // SUPABASE REAL-TIME REMOTE API (CROSS-DEVICE SHARED STATE)
  // =========================================================
  async fetchRemoteBootstrap(deviceId, localKtm = null) {
    if (!supabase) return null;

    // 1. Fetch active episode
    const { data: epRows, error: epErr } = await supabase
      .from('episodes')
      .select('*')
      .order('is_active', { ascending: false })
      .order('episode_number', { ascending: true })
      .limit(1);

    if (epErr || !epRows || epRows.length === 0) {
      throw epErr || new Error('No episodes found in Supabase');
    }

    const activeEpisode = normalizeEpisodeRow(epRows[0]);
    const likedMap = this.loadLikedNotes();

    // 2. Fetch student profile, device vote, active cycle mading notes, live ticker, published results & recent citizens in parallel
    const [
      studentRes,
      voteRes,
      madingRes,
      activityRes,
      citizensRes,
      countRes,
      publishedRes,
    ] = await Promise.all([
      supabase
        .from('students')
        .select('*')
        .eq('device_id', deviceId)
        .maybeSingle(),
      supabase
        .from('votes')
        .select('*')
        .eq('episode_id', activeEpisode.id)
        .eq('cycle_id', activeEpisode.cycleId)
        .eq('device_id', deviceId)
        .maybeSingle(),
      supabase
        .from('mading_notes')
        .select('*')
        .eq('episode_id', activeEpisode.id)
        .eq('cycle_id', activeEpisode.cycleId)
        .eq('is_deleted', false)
        .order('created_at', { ascending: false })
        .limit(100),
      supabase
        .from('live_activities')
        .select('*')
        .eq('episode_id', activeEpisode.id)
        .eq('cycle_id', activeEpisode.cycleId)
        .order('created_at', { ascending: false })
        .limit(18),
      supabase
        .from('students')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(20),
      supabase
        .from('students')
        .select('device_id', { count: 'exact', head: true }),
      supabase
        .from('published_results')
        .select('*')
        .order('episode_number', { ascending: false }),
    ]);

    let syncedStudent = studentRes.data
      ? normalizeStudentRow(studentRes.data)
      : null;

    // Auto-migrate existing local KTM to Supabase so returning device users stay registered
    if (!syncedStudent && localKtm && localKtm.username) {
      try {
        const upserted = await this.upsertRemoteKtm({
          deviceId,
          requestedNim: localKtm.nim,
          username: localKtm.username,
          facultyId: localKtm.facultyId,
          avatarId: localKtm.avatarId,
          avatarBg: localKtm.avatarBg,
          joinedAt: localKtm.joinedAt,
        });
        if (upserted?.student) {
          syncedStudent = upserted.student;
        }
      } catch (e) {
        console.warn('[dataService] Local KTM auto-sync skipped:', e);
      }
    }

    const userVotes = {};
    if (voteRes.data) {
      userVotes[activeEpisode.id] = {
        optionId: voteRes.data.option_id,
        code: `Opsi ${voteRes.data.option_code}`,
        title: voteRes.data.option_title || '',
        cycleId: voteRes.data.cycle_id,
      };
    }

    const madingList = Array.isArray(madingRes.data)
      ? madingRes.data
          .map((row) => normalizeMadingRow(row, likedMap))
          .filter(Boolean)
      : [];

    const liveActivities = Array.isArray(activityRes.data)
      ? activityRes.data.map(normalizeActivityRow).filter(Boolean)
      : [];

    const remoteCitizens = mapStudentsToCitizens(
      citizensRes.data || [],
      deviceId
    );

    const publishedResults = Array.isArray(publishedRes.data)
      ? publishedRes.data.map(normalizePublishedResultRow).filter(Boolean)
      : [];

    return {
      activeEpisode,
      buildings: buildBuildingsForEpisode(activeEpisode),
      facultyScores: activeEpisode.facultyScores,
      userKtm: syncedStudent || localKtm || null,
      userVotes,
      madingList,
      liveActivities,
      remoteCitizens,
      publishedResults,
      totalRegistered:
        typeof countRes.count === 'number'
          ? countRes.count
          : (citizensRes.data || []).length,
    };
  },

  async upsertRemoteKtm({
    deviceId,
    requestedNim,
    username,
    facultyId,
    avatarId,
    avatarBg,
    joinedAt,
  }) {
    if (!supabase) return null;
    const { data, error } = await supabase.rpc('upsert_student_ktm', {
      p_device_id: deviceId,
      p_requested_nim: requestedNim || '',
      p_username: username,
      p_faculty_id: facultyId,
      p_avatar_id: avatarId,
      p_avatar_bg: avatarBg,
      p_joined_at_label: joinedAt || '',
    });
    if (error) throw error;
    return {
      student: normalizeStudentRow(data?.student),
      isNew: Boolean(data?.is_new),
      totalRegistered: Number(data?.total_registered ?? 0),
    };
  },

  async castRemoteVote({ deviceId, episodeId, optionId }) {
    if (!supabase) return null;
    const { data, error } = await supabase.rpc('cast_episode_vote', {
      p_device_id: deviceId,
      p_episode_id: episodeId,
      p_option_id: optionId,
    });
    if (error) throw error;
    return {
      alreadyVoted: Boolean(data?.already_voted),
      episode: normalizeEpisodeRow(data?.episode),
      student: normalizeStudentRow(data?.student),
      vote: data?.vote
        ? {
            optionId: data.vote.option_id,
            code: `Opsi ${data.vote.option_code}`,
            title: data.vote.option_title || '',
            cycleId: data.vote.cycle_id,
          }
        : null,
    };
  },

  async sendRemoteBooster({ deviceId, episodeId }) {
    if (!supabase) return null;
    const { data, error } = await supabase.rpc('send_episode_booster', {
      p_device_id: deviceId,
      p_episode_id: episodeId,
    });
    if (error) throw error;
    return {
      episode: normalizeEpisodeRow(data?.episode),
      student: normalizeStudentRow(data?.student),
    };
  },

  async createRemoteMadingNote({ deviceId, episodeId, content, noteColor }) {
    if (!supabase) return null;
    const { data, error } = await supabase.rpc('create_mading_note', {
      p_device_id: deviceId,
      p_episode_id: episodeId,
      p_content: content,
      p_note_color: noteColor,
    });
    if (error) throw error;
    const likedMap = this.loadLikedNotes();
    if (data?.note?.id) {
      likedMap[data.note.id] = true;
      this.saveLikedNotes(likedMap);
    }
    return {
      note: normalizeMadingRow(data?.note, likedMap),
      student: normalizeStudentRow(data?.student),
    };
  },

  async adjustRemoteMadingLike({ noteId, delta }) {
    if (!supabase) return null;
    const { data, error } = await supabase.rpc('adjust_mading_like', {
      p_note_id: noteId,
      p_delta: delta,
    });
    if (error) throw error;
    const likedMap = this.loadLikedNotes();
    return normalizeMadingRow(data, likedMap);
  },

  async adminUpdateRemoteEpisode({
    adminPin,
    episodeId,
    title,
    summary,
    crisisBuildingId,
    targetVotes,
    tiktokUrl,
    youtubeUrl,
    optionTitles,
  }) {
    if (!supabase) return null;
    const { data, error } = await supabase.rpc('admin_update_episode', {
      p_admin_pin: adminPin,
      p_episode_id: episodeId,
      p_title: title,
      p_summary: summary,
      p_crisis_building_id: crisisBuildingId,
      p_target_votes: Number(targetVotes) || 5000,
      p_tiktok_url: tiktokUrl,
      p_youtube_url: youtubeUrl,
      p_option_titles: optionTitles,
    });
    if (error) throw error;
    return normalizeEpisodeRow(data);
  },

  async adminSwitchRemoteEpisode({ adminPin, episodeNumber }) {
    if (!supabase) return null;
    const { data, error } = await supabase.rpc('admin_switch_episode_preset', {
      p_admin_pin: adminPin,
      p_episode_number: episodeNumber,
    });
    if (error) throw error;
    return normalizeEpisodeRow(data);
  },

  async adminResetRemoteTimer({ adminPin, episodeId, hours = 72 }) {
    if (!supabase) return null;
    const { data, error } = await supabase.rpc('admin_reset_episode_timer', {
      p_admin_pin: adminPin,
      p_episode_id: episodeId,
      p_hours: hours,
    });
    if (error) throw error;
    return normalizeEpisodeRow(data);
  },

  async adminSetRemoteTimer({
    adminPin,
    episodeId,
    minutes = null,
    exactEndsAt = null,
  }) {
    if (!supabase) return null;
    const { data, error } = await supabase.rpc('admin_set_episode_timer', {
      p_admin_pin: adminPin,
      p_episode_id: episodeId,
      p_minutes: minutes,
      p_exact_ends_at: exactEndsAt,
    });
    if (error) throw error;
    return normalizeEpisodeRow(data);
  },

  async adminAdvanceAndPublishRemoteEpisode({
    adminPin,
    targetEpisodeNumber,
    publishPrevious = true,
    durationMinutes = DEFAULT_EPISODE_DURATION_MINUTES,
  }) {
    if (!supabase) return null;
    const { data, error } = await supabase.rpc(
      'admin_advance_and_publish_episode',
      {
        p_admin_pin: adminPin,
        p_target_episode_number: targetEpisodeNumber,
        p_publish_previous: publishPrevious,
        p_duration_minutes: durationMinutes,
      }
    );
    if (error) throw error;
    return {
      episode: normalizeEpisodeRow(data?.episode),
      publishedResult: normalizePublishedResultRow(data?.published_result),
    };
  },

  async adminPublishCurrentEpisodeResult({ adminPin, episodeId }) {
    if (!supabase) return null;
    const { data, error } = await supabase.rpc(
      'admin_publish_current_episode_result',
      {
        p_admin_pin: adminPin,
        p_episode_id: episodeId,
      }
    );
    if (error) throw error;
    return normalizePublishedResultRow(data);
  },

  async adminManagePublishedResult({
    adminPin,
    episodeId,
    isPublished,
    tiktokUrl = null,
    youtubeUrl = null,
  }) {
    if (!supabase) return null;
    const { data, error } = await supabase.rpc(
      'admin_manage_published_result',
      {
        p_admin_pin: adminPin,
        p_episode_id: episodeId,
        p_is_published: isPublished,
        p_tiktok_url: tiktokUrl,
        p_youtube_url: youtubeUrl,
      }
    );
    if (error) throw error;
    return normalizePublishedResultRow(data);
  },

  async adminSetRemoteShowcaseComplete({
    adminPin,
    episodeId,
    completed = true,
  }) {
    if (!supabase) return null;
    const { data, error } = await supabase.rpc('admin_set_showcase_complete', {
      p_admin_pin: adminPin,
      p_episode_id: episodeId,
      p_completed: completed,
    });
    if (error) throw error;
    return normalizeEpisodeRow(data);
  },

  async adminToggleRemotePinMading({ adminPin, noteId }) {
    if (!supabase) return null;
    const { data, error } = await supabase.rpc('admin_toggle_pin_mading', {
      p_admin_pin: adminPin,
      p_note_id: noteId,
    });
    if (error) throw error;
    const likedMap = this.loadLikedNotes();
    return normalizeMadingRow(data, likedMap);
  },

  async adminHideRemoteMadingNote({ adminPin, noteId }) {
    if (!supabase) return null;
    const { data, error } = await supabase.rpc('admin_hide_mading_note', {
      p_admin_pin: adminPin,
      p_note_id: noteId,
    });
    if (error) throw error;
    return data;
  },
};
