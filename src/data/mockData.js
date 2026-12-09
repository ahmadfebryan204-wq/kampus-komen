/**
 * 6 Fakultas / Kubu Utama Kampus Komen (Tahap 3–6)
 */
export const CAMPUS_FACULTIES = [
  {
    id: 'ilkomp',
    name: 'Ilmu Komputer',
    faculty: 'Kubu Ilmu Komputer',
    shortFaculty: 'Ilmu Komputer',
    motto: 'Penyelamat Server Kampus 💻',
    icon: '💻',
    color: '#1D4ED8',
    badge: 'FILKOM',
    initialBantuan: 760,
    initialVoters: 312,
  },
  {
    id: 'teknik',
    name: 'Teknik',
    faculty: 'Kubu Fakultas Teknik',
    shortFaculty: 'Teknik',
    motto: 'Solidaritas Tanpa Batas 🔧',
    icon: '⚙️',
    color: '#EA580C',
    badge: 'FT',
    initialBantuan: 715,
    initialVoters: 298,
  },
  {
    id: 'hukum',
    name: 'Hukum',
    faculty: 'Kubu Fakultas Hukum',
    shortFaculty: 'Hukum',
    motto: 'Debat Sampai Menang ⚖️',
    icon: '⚖️',
    color: '#DC2626',
    badge: 'FH',
    initialBantuan: 620,
    initialVoters: 254,
  },
  {
    id: 'feb',
    name: 'Ekonomi & Bisnis',
    faculty: 'Kubu Ekonomi & Bisnis',
    shortFaculty: 'Ekonomi & Bisnis',
    motto: 'Cuan & Diplomasi Kantin 💼',
    icon: '📈',
    color: '#D97706',
    badge: 'FEB',
    initialBantuan: 545,
    initialVoters: 229,
  },
  {
    id: 'fsrd',
    name: 'Seni & Desain',
    faculty: 'Kubu Seni & Desain',
    shortFaculty: 'Seni & Desain',
    motto: 'Estetik Walau Begadang 🎨',
    icon: '🎨',
    color: '#9333EA',
    badge: 'FSRD',
    initialBantuan: 430,
    initialVoters: 184,
  },
  {
    id: 'fkip',
    name: 'Keguruan',
    faculty: 'Kubu Fakultas Keguruan',
    shortFaculty: 'Keguruan',
    motto: 'Sabar Menghadapi Revisi 📚',
    icon: '🎓',
    color: '#0D9488',
    badge: 'FKIP',
    initialBantuan: 350,
    initialVoters: 151,
  },
];

export const CAMPUS_MAJORS = CAMPUS_FACULTIES;

export const INITIAL_FACULTY_SCORES = Object.fromEntries(
  CAMPUS_FACULTIES.map((f) => [
    f.id,
    { bantuan: f.initialBantuan, voters: f.initialVoters },
  ])
);

export const STUDENT_AVATARS = [
  { id: 'skripsi', label: 'Pejuang Skripsi', emoji: '🎓', defaultBg: '#FEF08A' },
  { id: 'ngoding', label: 'Si Paling Ngoding', emoji: '💻', defaultBg: '#BAE6FD' },
  { id: 'kantin', label: 'Duta Kantin', emoji: '🧋', defaultBg: '#A7F3D0' },
  { id: 'parkir', label: 'Pembalap Parkir', emoji: '🛵', defaultBg: '#FED7AA' },
  { id: 'aktivis', label: 'Aktivis Kampus', emoji: '📢', defaultBg: '#FBCFE8' },
  { id: 'senja', label: 'Anak Senja Artsy', emoji: '🎨', defaultBg: '#E9D5FF' },
];

export const AVATAR_BG_COLORS = [
  { id: 'yellow', label: 'Kuning Stabilo', hex: '#FEF08A' },
  { id: 'sky', label: 'Biru Langit', hex: '#BAE6FD' },
  { id: 'mint', label: 'Mint Segar', hex: '#A7F3D0' },
  { id: 'pink', label: 'Pink Permen', hex: '#FBCFE8' },
  { id: 'lilac', label: 'Ungu Lilac', hex: '#E9D5FF' },
  { id: 'peach', label: 'Peach Hangat', hex: '#FED7AA' },
];

export function getContributionRank(profile) {
  const totalActions =
    (profile?.votesCount || 0) +
    (profile?.postsCount || 0) +
    (profile?.boostsCount || 0);

  if (totalActions >= 3) {
    return {
      level: 3,
      title: 'Legenda Kampus',
      emoji: '👑',
      badgeHex: '#FDBA74',
      textHex: '#7C2D12',
      progress: 100,
      totalActions,
      nextLabel: 'Gelar Tertinggi Tercapai! Namamu abadi di Kampus Komen.',
    };
  }

  if (totalActions >= 1) {
    return {
      level: 2,
      title: 'Pahlawan Kampus',
      emoji: '⚡',
      badgeHex: '#6EE7B7',
      textHex: '#064E3B',
      progress: Math.min(90, 45 + totalActions * 20),
      totalActions,
      nextLabel: `Kurang ${3 - totalActions} kontribusi lagi menuju gelar "Legenda Kampus" 👑`,
    };
  }

  return {
    level: 1,
    title: 'Maba Baru',
    emoji: '🌱',
    badgeHex: '#FEF08A',
    textHex: '#0F172A',
    progress: 18,
    totalActions: 0,
    nextLabel: 'Bantu 1 misi / dorong semangat buat naik jadi "Pahlawan Kampus" ⚡',
  };
}

export const INITIAL_BUILDINGS = [
  {
    id: 'gerbang',
    name: 'Gerbang Utama & Pos Satpam',
    shortLabel: 'Gerbang & Satpam',
    zoneCode: 'ZONA 01',
    iconEmoji: '🚧',
    status: 'normal',
    accentColor: '#334155',
    mapPos: { x: 205, y: 525 },
    alertBubble: 'Antrean mengular sampai jalan raya!',
    summary:
      'Benteng pertahanan terakhir kampus. Tempat mahasiswa telat mendadak jadi paling sopan sedunia sambil nyapa "Pagi Pak Komandan!" biar nggak ditanyain KTM.',
    activeIncident:
      'Pak Satpam ikut memantau siapa yang terakhir kali meminjam kunci lemari proyektor GKB.',
    crowdCount: 164,
    relatedEpisodeId: 'ep-1',
    history: [
      { ep: 'Ep. 1', text: 'Buku log peminjaman kunci dicek oleh Pak Satpam.' },
      { ep: 'Ep. 0', text: 'Palang pintu otomatis dipasang saat peresmian Kampus Komen.' },
    ],
  },
  {
    id: 'gkb',
    name: 'Gedung Kuliah Bersama (GKB)',
    shortLabel: 'GKB',
    zoneCode: 'ZONA 02',
    iconEmoji: '🏛️',
    status: 'darurat',
    accentColor: '#1D4ED8',
    mapPos: { x: 500, y: 168 },
    alertBubble: 'Kunci proyektor hilang! Butuh bantuan!',
    summary:
      'Gedung tertinggi yang lift-nya selalu penuh pas menit 07.59. Lantai 1 adem kayak kulkas, tapi begitu kunci proyektor kelas hilang pas dosen sudah dekat pintu, satu kelas langsung keringat dingin!',
    activeIncident:
      'ZONA MASALAH AKTIF: Kunci kotak proyektor & kabel HDMI di GKB lenyap entah ke mana, padahal suara sepatu dosen killer sudah terdengar di lorong depan pintu!',
    crowdCount: 342,
    relatedEpisodeId: 'ep-1',
    history: [
      { ep: 'Ep. 1', text: 'DARURAT: Kunci proyektor hilang tepat 2 menit sebelum dosen masuk kelas!' },
      { ep: 'Ep. 0', text: 'Proyektor HD selesai dipasang berkat voting warga TikTok.' },
    ],
  },
  {
    id: 'kantin',
    name: 'Kantin Kejujuran',
    shortLabel: 'Kantin Kejujuran',
    zoneCode: 'ZONA 03',
    iconEmoji: '🍜',
    status: 'normal',
    accentColor: '#16A34A',
    mapPos: { x: 815, y: 195 },
    alertBubble: 'Kantin kehabisan nasi & antrean membludak!',
    summary:
      'Pusat diplomasi angkatan, gosip kampus, dan penyelamat dompet tanggal tua. Kabarnya Ibu Penjaga Kantin punya laci ajaib berisi segala barang mahasiswa yang ketinggalan, termasuk kunci serep!',
    activeIncident:
      'Dandang nasi Kantin Kejujuran mendadak ludes sementara ratusan mahasiswa lapar mengular sampai lapangan!',
    crowdCount: 235,
    relatedEpisodeId: 'ep-2',
    history: [
      { ep: 'Ep. 0', text: 'Menu Paket Hemat Mahasiswa Rp10.000 resmi dibuka atas pilihan netizen.' },
    ],
  },
  {
    id: 'perpus',
    name: 'Perpustakaan Pusat',
    shortLabel: 'Perpustakaan',
    zoneCode: 'ZONA 04',
    iconEmoji: '📚',
    status: 'normal',
    accentColor: '#0D9488',
    mapPos: { x: 185, y: 188 },
    alertBubble: 'Colokan penuh & meja rebutan!',
    summary:
      'Surga AC paling dingin se-kampus. 20% mahasiswa beneran baca jurnal ilmiah, 30% numpang ngecas laptop sampai penuh, dan 50% sisanya tidur siang elegan berbantal tas ransel.',
    activeIncident: null,
    crowdCount: 148,
    relatedEpisodeId: 'ep-3',
    history: [
      { ep: 'Ep. 0', text: 'Beanbag & colokan tambahan dipasang di tiap sudut ruang baca.' },
    ],
  },
  {
    id: 'parkiran',
    name: 'Parkiran Mahasiswa',
    shortLabel: 'Parkiran Mahasiswa',
    zoneCode: 'ZONA 05',
    iconEmoji: '🛵',
    status: 'darurat',
    accentColor: '#EF4444',
    mapPos: { x: 525, y: 515 },
    alertBubble: 'Macet total! Butuh bantuan!',
    summary:
      'Arena Tetris level dewa! Masuk bawa motor matic, pas keluar spionnya udah pindah arah saking rapetnya. Salah parkir paralel sedikit aja, motormu bisa keangkut sampai semester depan.',
    activeIncident:
      'Parkiran masih super padat oleh motor mahasiswa pagi; kurir pembawa kabel cadangan harus lari kaki menerobos barisan motor!',
    crowdCount: 386,
    relatedEpisodeId: 'ep-1',
    history: [
      { ep: 'Ep. 1', text: 'Parkiran penuh oleh rombongan kelas pagi yang buru-buru ke GKB.' },
      { ep: 'Ep. 0', text: 'Garis parkir kuning selesai dicat oleh panitia ospek.' },
    ],
  },
  {
    id: 'ukm',
    name: 'Lapangan & Sekretariat UKM',
    shortLabel: 'Lapangan & UKM',
    zoneCode: 'ZONA 06',
    iconEmoji: '🏀',
    status: 'normal',
    accentColor: '#D97706',
    mapPos: { x: 820, y: 495 },
    alertBubble: 'Anak Teknik lagi ngumpul bawa stok kabel!',
    summary:
      'Markas mahasiswa kura-kura (kuliah-rapat-kuliah-rapat) sekaligus tongkrongan anak Teknik di gedung sebelah yang tasnya selalu berisi obeng, lakban hitam, dan kabel cadangan.',
    activeIncident:
      'Anak Teknik di sekre gedung sebelah siap meminjamkan kabel proyektor cadangan bila Opsi A menang!',
    crowdCount: 179,
    relatedEpisodeId: 'ep-1',
    history: [
      { ep: 'Ep. 0', text: 'Ring basket baru & deretan kontainer Sekre UKM selesai dibangun.' },
    ],
  },
];

export const CAMPUS_CROWD_AVATARS = [
  { id: 'av-1', username: '@budi_TI', faculty: 'Teknik', zoneId: 'parkiran', x: 438, y: 468, bg: '#DBEAFE', shirt: '#EA580C', hair: '#1E293B', skin: '#FDE68A', acc: 'glasses', mood: 'Bawa kabel cadangan dari Teknik! 🔌' },
  { id: 'av-2', username: '@rehan_FT', faculty: 'Teknik', zoneId: 'parkiran', x: 608, y: 462, bg: '#CCFBF1', shirt: '#EA580C', hair: '#0F172A', skin: '#FED7AA', acc: 'helmet', mood: 'Motor ketahan 3 lapis bro!' },
  { id: 'av-3', username: '@dinda_FEB', faculty: 'Ekonomi & Bisnis', zoneId: 'parkiran', x: 466, y: 584, bg: '#FEF3C7', shirt: '#D97706', hair: '#451A03', skin: '#FDE68A', acc: 'beret', mood: 'Buru-buru lari ke GKB 🚨' },
  { id: 'av-4', username: '@farhan_FH', faculty: 'Hukum', zoneId: 'parkiran', x: 586, y: 585, bg: '#FEE2E2', shirt: '#DC2626', hair: '#1E293B', skin: '#FDBA74', acc: 'cap', mood: 'Ayo bantu dorong progress misi!' },
  { id: 'av-5', username: '@citra_FSRD', faculty: 'Seni & Desain', zoneId: 'parkiran', x: 642, y: 528, bg: '#F3E8FF', shirt: '#9333EA', hair: '#581C87', skin: '#FEF08A', acc: 'headset', mood: 'Tim drama mati lampu hadir 😂' },

  { id: 'av-6', username: '@anto_FILKOM', faculty: 'Ilmu Komputer', zoneId: 'gerbang', x: 118, y: 478, bg: '#DBEAFE', shirt: '#1D4ED8', hair: '#0F172A', skin: '#FED7AA', acc: 'helmet', mood: 'Tanya kunci ke Pos Satpam 🙏' },
  { id: 'av-7', username: '@salsa_FH', faculty: 'Hukum', zoneId: 'gerbang', x: 288, y: 566, bg: '#FFE4E6', shirt: '#DC2626', hair: '#3B0764', skin: '#FDE68A', acc: 'glasses', mood: 'Lagi nego sama Pak Komandan!' },
  { id: 'av-8', username: '@gilang_FKIP', faculty: 'Keguruan', zoneId: 'gerbang', x: 292, y: 454, bg: '#CCFBF1', shirt: '#0D9488', hair: '#1E293B', skin: '#FED7AA', acc: 'cap', mood: 'Live report dari depan pos! 📱' },

  { id: 'av-9', username: '@kevin_FILKOM', faculty: 'Ilmu Komputer', zoneId: 'gkb', x: 392, y: 214, bg: '#E0F2FE', shirt: '#1D4ED8', hair: '#0F172A', skin: '#FDE68A', acc: 'glasses', mood: 'Dosen udah di lorong GKB!! 💀' },
  { id: 'av-10', username: '@putri_FEB', faculty: 'Ekonomi & Bisnis', zoneId: 'gkb', x: 604, y: 218, bg: '#FEF9C3', shirt: '#D97706', hair: '#451A03', skin: '#FED7AA', acc: 'none', mood: 'Kunci proyektor siapa yang bawa?! 😭' },
  { id: 'av-11', username: '@reza_FH', faculty: 'Hukum', zoneId: 'gkb', x: 472, y: 274, bg: '#FEE2E2', shirt: '#DC2626', hair: '#1E293B', skin: '#FDBA74', acc: 'none', mood: 'Tahan pintu kelas dulu guys!' },
  { id: 'av-12', username: '@nisa_FKIP', faculty: 'Keguruan', zoneId: 'gkb', x: 548, y: 282, bg: '#CCFBF1', shirt: '#0D9488', hair: '#31102F', skin: '#FDE68A', acc: 'headset', mood: 'Slide presentasi belum nyala!' },

  { id: 'av-13', username: '@nadia_FSRD', faculty: 'Seni & Desain', zoneId: 'perpus', x: 108, y: 268, bg: '#F3E8FF', shirt: '#9333EA', hair: '#4C1D95', skin: '#FEF08A', acc: 'beret', mood: 'Numpang AC + ngecas iPad ❄️' },
  { id: 'av-14', username: '@arif_FILKOM', faculty: 'Ilmu Komputer', zoneId: 'perpus', x: 274, y: 256, bg: '#DBEAFE', shirt: '#1D4ED8', hair: '#0F172A', skin: '#FED7AA', acc: 'glasses', mood: 'Nyari jurnal malah ketiduran 😴' },
  { id: 'av-15', username: '@maya_FEB', faculty: 'Ekonomi & Bisnis', zoneId: 'perpus', x: 238, y: 108, bg: '#FEF3C7', shirt: '#D97706', hair: '#292524', skin: '#FDE68A', acc: 'none', mood: 'Revisi Bab 2 dikit lagi kelar!' },

  { id: 'av-16', username: '@dimas_FEB', faculty: 'Ekonomi & Bisnis', zoneId: 'kantin', x: 722, y: 262, bg: '#DCFCE7', shirt: '#16A34A', hair: '#1E293B', skin: '#FDBA74', acc: 'cap', mood: 'Bu Kantin lagi nyari kunci serep! 🔑' },
  { id: 'av-17', username: '@tasya_FKIP', faculty: 'Keguruan', zoneId: 'kantin', x: 902, y: 282, bg: '#CCFBF1', shirt: '#0D9488', hair: '#451A03', skin: '#FDE68A', acc: 'none', mood: 'Antre makan siang di kantin 🔥' },
  { id: 'av-18', username: '@yoga_FILKOM', faculty: 'Ilmu Komputer', zoneId: 'kantin', x: 744, y: 122, bg: '#E0E7FF', shirt: '#1D4ED8', hair: '#0F172A', skin: '#FED7AA', acc: 'headset', mood: 'Wi-Fi kantin paling kenceng!' },

  { id: 'av-19', username: '@bima_FT', faculty: 'Teknik', zoneId: 'ukm', x: 726, y: 446, bg: '#FFEDD5', shirt: '#EA580C', hair: '#1E293B', skin: '#FDBA74', acc: 'cap', mood: 'Stok kabel HDMI Teknik aman! 🔧' },
  { id: 'av-20', username: '@raka_FSRD', faculty: 'Seni & Desain', zoneId: 'ukm', x: 906, y: 432, bg: '#F3E8FF', shirt: '#9333EA', hair: '#27272A', skin: '#FDE68A', acc: 'headset', mood: 'Siap akting mati lampu total 🎭' },
  { id: 'av-21', username: '@vina_FH', faculty: 'Hukum', zoneId: 'ukm', x: 748, y: 586, bg: '#FFE4E6', shirt: '#DC2626', hair: '#1E293B', skin: '#FED7AA', acc: 'none', mood: 'Rapat panitia pensi sampai malam!' },
  { id: 'av-22', username: '@aldo_FT', faculty: 'Teknik', zoneId: 'gkb', x: 382, y: 365, bg: '#FFEDD5', shirt: '#EA580C', hair: '#0F172A', skin: '#FDE68A', acc: 'glasses', mood: 'Lari antar kabel lewat Bundaran! 🌟' },
];

/**
 * Preset Siap Klik untuk Dashboard Admin Rahasia (/admin — Tahap 6)
 */
export const EPISODE_PRESETS = [
  {
    presetId: 'preset-ep1',
    presetLabel: 'Episode 1 (Proyektor Hilang)',
    episodeId: 'ep-1',
    number: 1,
    title: 'EPISODE 1: Kunci Proyektor Hilang & Dosen Sudah di Depan Pintu!',
    badge: 'EPISODE 1: Kunci Proyektor Hilang & Dosen Sudah di Depan Pintu!',
    videoHook:
      '"Gawat! Presentasi kelompok dimulai 2 menit lagi, kunci kotak proyektor hilang, dan langkah sepatu dosen killer udah di depan pintu!"',
    storySummary:
      'Satu kelas di Gedung Kuliah Bersama (GKB) langsung panik! Budi yang bertugas menyiapkan proyektor baru sadar kunci lemari & konektornya lenyap, sementara siluet Pak Dosen sudah terlihat di kaca pintu kelas. Kumpulkan 5.000 bantuan warga dan tentukan tindakan penyelamatan yang bakal terjadi di Video Episode 2!',
    locationIds: ['gkb', 'parkiran'],
    alertBubble: 'Kunci proyektor hilang! Butuh bantuan!',
    progressCurrent: 3420,
    progressTarget: 5000,
    options: [
      {
        id: 'opt-a',
        code: 'A',
        title: 'Pinjam kabel cadangan ke anak Teknik di gedung sebelah',
        description:
          'Utus pelari tercepat lewat jendela belakang menuju tongkrongan anak Teknik buat pinjam kabel HDMI panjang & obeng darurat.',
        tag: 'Jalur Solidaritas Teknik',
        color: '#2563EB',
        votes: 1162,
      },
      {
        id: 'opt-b',
        code: 'B',
        title: 'Minta bantuan penjaga kantin buat cari kunci serep',
        description:
          'Hubungi Ibu Penjaga Kantin Kejujuran yang legendaris karena lacinya menyimpan ratusan kunci serep dan barang mahasiswa ketinggalan.',
        tag: 'Jalur Intel Kantin',
        color: '#16A34A',
        votes: 1471,
      },
      {
        id: 'opt-c',
        code: 'C',
        title: 'Bikin drama pura-pura mati lampu biar kelas ditunda',
        description:
          'Kompak matikan saklar lampu kelas & pasang wajah bingung berjamaah supaya Pak Dosen memindahkan jadwal presentasi ke minggu depan.',
        tag: 'Plot Twist Absurd',
        color: '#9333EA',
        votes: 787,
      },
    ],
  },
  {
    presetId: 'preset-ep2',
    presetLabel: 'Episode 2 (Kantin Kehabisan Nasi & Antrean Membludak)',
    episodeId: 'ep-2',
    number: 2,
    title: 'EPISODE 2: Kantin Kehabisan Nasi & Antrean Membludak!',
    badge: 'EPISODE 2: Kantin Kehabisan Nasi & Antrean Membludak!',
    videoHook:
      '"Jam istirahat cuma 25 menit sebelum kuis siang, tapi dandang nasi Kantin Kejujuran kosong melompong dan antrean mahasiswa lapar mengular sampai lapangan!"',
    storySummary:
      'Setelah proyektor GKB berhasil diselamatkan berkat kunci serep Bu Kantin, ratusan mahasiswa menyerbu Kantin Kejujuran! Gawatnya, lauk ayam geprek masih segunung tapi stok nasi putih habis total, padahal kuis siang dimulai sebentar lagi. Bantu tentukan solusi penyelamatan perut warga kampus!',
    locationIds: ['kantin'],
    alertBubble: 'Kehabisan nasi & antrean membludak!',
    progressCurrent: 2180,
    progressTarget: 5000,
    options: [
      {
        id: 'ep2-a',
        code: 'A',
        title: 'Patungan se-angkatan borong nasi bungkus di luar gerbang',
        description:
          'Kirim tim kurir motor tercepat ke 3 warung Padang depan kampus buat memborong 100 porsi nasi putih hangat.',
        tag: 'Ekspedisi Nasi',
        color: '#2563EB',
        votes: 820,
      },
      {
        id: 'ep2-b',
        code: 'B',
        title: 'Masak mie instan darurat 50 porsi pakai dispenser Sekre UKM',
        description:
          'Ubah halaman Sekretariat UKM jadi dapur umum mie instan penyambung nyawa sebelum masuk kuis siang.',
        tag: 'Dapur Darurat UKM',
        color: '#16A34A',
        votes: 940,
      },
      {
        id: 'ep2-c',
        code: 'C',
        title: 'Bantu Ibu Kantin tanak beras kilat pakai 5 magic com anak kos',
        description:
          'Panggil anak kos radius 200 meter dari kampus buat bawa magic com masing-masing ke Kantin Kejujuran!',
        tag: 'Gotong Royong Kosan',
        color: '#9333EA',
        votes: 420,
      },
    ],
  },
  {
    presetId: 'preset-ep3',
    presetLabel: 'Episode 3 (Bencana War KRS & Server Meledak)',
    episodeId: 'ep-3',
    number: 3,
    title: 'EPISODE 3: Bencana War KRS & Server Akademik Berasap!',
    badge: 'EPISODE 3: Bencana War KRS & Server Akademik Berasap!',
    videoHook:
      '"5 menit lagi batas War KRS tutup, tapi server akademik malah ngebul! Kelas dosen santai sisa 1 kursi!"',
    storySummary:
      'Ratusan mahasiswa menyerbu portal SIAKAD serentak untuk War KRS semester baru. Tiba-tiba ruang server di GKB berasap dan layar laptop semua mahasiswa cuma muter loading!',
    locationIds: ['gkb', 'perpus'],
    alertBubble: 'Server War KRS berasap! Butuh bantuan!',
    progressCurrent: 1640,
    progressTarget: 5000,
    options: [
      {
        id: 'ep3-a',
        code: 'A',
        title: 'Dinginkan Ruang Server Pakai 10 Kipas Angin Anak Sekre UKM',
        description: 'Kumpulkan semua kipas angin dari Sekretariat UKM dan arahkan langsung ke rak server.',
        tag: 'Teknik Darurat',
        color: '#2563EB',
        votes: 540,
      },
      {
        id: 'ep3-b',
        code: 'B',
        title: 'Nego Pak Dekan Sambil Bawa Gorengan Hangat Kantin Kejujuran',
        description: 'Minta perpanjangan waktu War KRS 24 jam pakai jalur negosiasi kekeluargaan.',
        tag: 'Jalur Langit',
        color: '#16A34A',
        votes: 680,
      },
      {
        id: 'ep3-c',
        code: 'C',
        title: 'Tarik Kabel LAN 100 Meter dari Router Wi-Fi Kantin Kejujuran',
        description: 'Sambungkan server darurat ke router Kantin Kejujuran yang terkenal paling kebal badai.',
        tag: 'Ide Brilian',
        color: '#9333EA',
        votes: 420,
      },
    ],
  },
];

export const INITIAL_EPISODES = [
  {
    id: 'ep-1',
    number: 1,
    badge: EPISODE_PRESETS[0].badge,
    title: EPISODE_PRESETS[0].title,
    status: 'active',
    resolutionStatus: 'BELUM TERSELESAIKAN',
    progressCurrent: EPISODE_PRESETS[0].progressCurrent,
    progressTarget: EPISODE_PRESETS[0].progressTarget,
    initialProgress: EPISODE_PRESETS[0].progressCurrent,
    locationIds: EPISODE_PRESETS[0].locationIds,
    deadlineText: 'Target 5.000 Bantuan Warga • Menentukan Alur Episode 2',
    videoHook: EPISODE_PRESETS[0].videoHook,
    storySummary: EPISODE_PRESETS[0].storySummary,
    votingLocked: false,
    options: EPISODE_PRESETS[0].options,
  },
  {
    id: 'ep-2',
    number: 2,
    badge: EPISODE_PRESETS[1].badge,
    title: EPISODE_PRESETS[1].title,
    status: 'upcoming',
    resolutionStatus: 'BELUM TERSELESAIKAN',
    progressCurrent: EPISODE_PRESETS[1].progressCurrent,
    progressTarget: EPISODE_PRESETS[1].progressTarget,
    initialProgress: EPISODE_PRESETS[1].progressCurrent,
    locationIds: EPISODE_PRESETS[1].locationIds,
    deadlineText: 'Siap Diaktifkan Lewat Preset /admin',
    videoHook: EPISODE_PRESETS[1].videoHook,
    storySummary: EPISODE_PRESETS[1].storySummary,
    votingLocked: false,
    options: EPISODE_PRESETS[1].options,
  },
  {
    id: 'ep-3',
    number: 3,
    badge: EPISODE_PRESETS[2].badge,
    title: EPISODE_PRESETS[2].title,
    status: 'upcoming',
    resolutionStatus: 'BELUM TERSELESAIKAN',
    progressCurrent: EPISODE_PRESETS[2].progressCurrent,
    progressTarget: EPISODE_PRESETS[2].progressTarget,
    initialProgress: EPISODE_PRESETS[2].progressCurrent,
    locationIds: EPISODE_PRESETS[2].locationIds,
    deadlineText: 'Segera Tayang di TikTok',
    videoHook: EPISODE_PRESETS[2].videoHook,
    storySummary: EPISODE_PRESETS[2].storySummary,
    votingLocked: false,
    options: EPISODE_PRESETS[2].options,
  },
  {
    id: 'ep-0',
    number: 0,
    badge: 'EPISODE 0 (PROLOG): GERBANG KAMPUS RESMI DIBUKA',
    title: 'EPISODE 0: Pembangunan Kampus Komen dari Komentar Pertama',
    status: 'completed',
    resolutionStatus: 'MISI BERHASIL',
    progressCurrent: 5000,
    progressTarget: 5000,
    initialProgress: 5000,
    locationIds: ['kantin', 'perpus'],
    deadlineText: 'Selesai — Target 5.000 Tercapai!',
    videoHook: '"Follow = Jadi Mahasiswa! Kalian mau fasilitas apa dulu yang dibangun di Kampus Komen?"',
    storySummary:
      'Episode pembuka ketika ribuan penonton TikTok pertama kali memilih fasilitas prioritas di peta kampus virtual kita.',
    votingLocked: true,
    winningOptionTitle: 'Bangun Kantin Kejujuran + Wi-Fi Kencang & Perpustakaan Ber-AC',
    options: [
      {
        id: 'ep0-a',
        code: 'A',
        title: 'Bangun Kantin Kejujuran + Wi-Fi Kencang & Perpustakaan Ber-AC',
        description: 'Pilihan mayoritas warga agar mahasiswa betah nongkrong sambil nugas.',
        tag: 'Pemenang!',
        color: '#2563EB',
        votes: 3120,
      },
      {
        id: 'ep0-b',
        code: 'B',
        title: 'Bangun Eskalator Khusus dari Parkiran ke Lantai 4 GKB',
        description: 'Biar nggak ngos-ngosan pas kelas jam 07.00 pagi.',
        tag: 'Runner Up',
        color: '#16A34A',
        votes: 1290,
      },
      {
        id: 'ep0-c',
        code: 'C',
        title: 'Bangun Kapsul Tidur Siang di Perpustakaan Pusat',
        description: 'Tempat istirahat resmi sambil menunggu kelas berikutnya.',
        tag: 'Unik',
        color: '#9333EA',
        votes: 590,
      },
    ],
  },
];

export const INITIAL_MADING_POSTS = [
  {
    id: 'm-1',
    author: '@dina.skripsi',
    nim: '2026-KK-0412',
    facultyId: 'fsrd',
    major: 'Seni & Desain',
    avatarEmoji: '🎨',
    category: 'Usul Solusi',
    content:
      'Opsi C paling kocak plis! Matiin saklar kelas terus semua akting panik "Yah mati lampu Pak!" biar masuk Episode 2 😭🎭',
    likes: 214,
    likedByMe: false,
    isPinned: true,
    createdAt: '2 menit lalu',
    stickyColor: 'bg-yellow-200',
    pinColor: 'bg-red-500',
  },
  {
    id: 'm-2',
    author: '@reza_TI',
    nim: '2026-KK-0194',
    facultyId: 'teknik',
    major: 'Teknik',
    avatarEmoji: '⚙️',
    category: 'Usul Solusi',
    content:
      'Anak Teknik siap lari bawa kabel HDMI 10 meter dari gedung sebelah! Ayo kubu Teknik kompak menangkan Opsi A! 🔧🔥',
    likes: 178,
    likedByMe: false,
    isPinned: false,
    createdAt: '6 menit lalu',
    stickyColor: 'bg-sky-200',
    pinColor: 'bg-blue-600',
  },
  {
    id: 'm-3',
    author: '@siti_FEB',
    nim: '2026-KK-0903',
    facultyId: 'feb',
    major: 'Ekonomi & Bisnis',
    avatarEmoji: '📈',
    category: 'Laporan Situasi',
    content:
      'Info A1 Kantin: Kaleng biskuit Bu Kantin isinya ratusan kunci serep kelas GKB, gas pilih Opsi B sekalian beli gorengan! 🔑',
    likes: 156,
    likedByMe: false,
    isPinned: false,
    createdAt: '11 menit lalu',
    stickyColor: 'bg-emerald-200',
    pinColor: 'bg-amber-500',
  },
  {
    id: 'm-4',
    author: '@kevin_FILKOM',
    nim: '2026-KK-0778',
    facultyId: 'ilkomp',
    major: 'Ilmu Komputer',
    avatarEmoji: '💻',
    category: 'Curhat Kampus',
    content:
      'Hukum alam presentasi: giliran kelompok udah siap malah kunci proyektor gaib, giliran belum siap proyektor nyala 4K 💀',
    likes: 193,
    likedByMe: false,
    isPinned: false,
    createdAt: '18 menit lalu',
    stickyColor: 'bg-pink-200',
    pinColor: 'bg-purple-600',
  },
  {
    id: 'm-5',
    author: '@salsa_FH',
    nim: '2026-KK-0529',
    facultyId: 'hukum',
    major: 'Hukum',
    avatarEmoji: '⚖️',
    category: 'Usul Solusi',
    content:
      'Anak Hukum siap ajak Pak Dosen debat pasal tata tertib kelas di depan pintu 5 menit biar kurir kabel sempat nyampe! 😂',
    likes: 131,
    likedByMe: false,
    isPinned: false,
    createdAt: '25 menit lalu',
    stickyColor: 'bg-purple-200',
    pinColor: 'bg-rose-500',
  },
  {
    id: 'm-6',
    author: '@gilang_FKIP',
    nim: '2026-KK-0641',
    facultyId: 'fkip',
    major: 'Keguruan',
    avatarEmoji: '🎓',
    category: 'Curhat Kampus',
    content:
      'Tulis spidol di papan tulis aja sambil senyum ramah ala calon guru teladan, dijamin hati dosen killer langsung luluh ✨',
    likes: 88,
    likedByMe: false,
    isPinned: false,
    createdAt: '34 menit lalu',
    stickyColor: 'bg-orange-200',
    pinColor: 'bg-emerald-600',
  },
];

export const INITIAL_LIVE_ACTIVITIES = [
  {
    id: 'act-1',
    user: '@reza_TI',
    faculty: 'Teknik',
    color: '#EA580C',
    action: 'baru memilih Opsi A!',
    emoji: '🗳️',
  },
  {
    id: 'act-2',
    user: '@siti_FEB',
    faculty: 'Ekonomi & Bisnis',
    color: '#D97706',
    action: 'menempel pesan di Mading!',
    emoji: '📌',
  },
  {
    id: 'act-3',
    user: '@kevin_FILKOM',
    faculty: 'Ilmu Komputer',
    color: '#1D4ED8',
    action: 'mendorong semangat misi (+15 Bantuan)!',
    emoji: '🔥',
  },
  {
    id: 'act-4',
    user: '@dina_FSRD',
    faculty: 'Seni & Desain',
    color: '#9333EA',
    action: 'baru memilih Opsi C!',
    emoji: '🎭',
  },
  {
    id: 'act-5',
    user: '@salsa_FH',
    faculty: 'Hukum',
    color: '#DC2626',
    action: 'menyetujui sticky note di Mading Kampus!',
    emoji: '❤️',
  },
  {
    id: 'act-6',
    user: '@gilang_FKIP',
    faculty: 'Keguruan',
    color: '#0D9488',
    action: 'baru memilih Opsi B!',
    emoji: '🔑',
  },
];
