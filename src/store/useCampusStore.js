import { create } from 'zustand';
import {
  CAMPUS_FACULTIES,
  STUDENT_AVATARS,
  INITIAL_LIVE_ACTIVITIES,
  EPISODE_PRESETS,
  getContributionRank,
} from '../data/mockData';
import { campusService } from '../services/campusService';

export const BOOST_COOLDOWN_MS = 10000;
export const MAIN_VOTE_PROGRESS_POINTS = 25;
export const BOOST_PROGRESS_POINTS = 15;
export const MADING_FACULTY_POINTS = 10;
export const DEFAULT_ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || '123456';

const ADMIN_SESSION_KEY = 'kampus_komen_admin_auth_v1';

const STICKY_COLORS = [
  'bg-yellow-200',
  'bg-sky-200',
  'bg-emerald-200',
  'bg-pink-200',
  'bg-purple-200',
  'bg-orange-200',
];

const PIN_COLORS = [
  'bg-red-500',
  'bg-blue-600',
  'bg-emerald-600',
  'bg-amber-500',
  'bg-purple-600',
  'bg-rose-500',
];

function checkInitialAdminRoute() {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname.replace(/\/+$/, '') === '/admin' ||
    window.location.hash === '#/admin'
  );
}

function checkInitialAdminAuth() {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return false;
    return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function deriveDisplayName(rawInput, explicitDisplayName) {
  if (explicitDisplayName && explicitDisplayName.trim()) {
    return explicitDisplayName.trim();
  }
  const cleaned = rawInput
    .trim()
    .replace(/^@+/, '')
    .replace(/[._-]+/g, ' ')
    .trim();
  if (!cleaned) return 'Warga Kampus';
  return cleaned
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
    .slice(0, 26);
}

const initialPersisted = campusService.getInitialState();

const persistSlice = (state) => {
  campusService.persistState({
    activeEpisodeId: state.activeEpisodeId,
    buildings: state.buildings,
    episodes: state.episodes,
    madingPosts: state.madingPosts,
    facultyScores: state.facultyScores,
    userVotes: state.userVotes,
    lastBoostAt: state.lastBoostAt,
    studentProfile: state.studentProfile,
    totalRegisteredStudents: state.totalRegisteredStudents,
  });
};

export const useCampusStore = create((set, get) => ({
  // Navigation & Route state
  activeTab: 'peta',
  isAdminRoute: checkInitialAdminRoute(),
  isAdminAuthenticated: checkInitialAdminAuth(),
  isAdminOpen: false,

  // Tahap 6: Cinematic TikTok Recording Mode
  isCinematicMode: false,
  isWinnerModalOpen: false,

  selectedBuildingId: null,
  focusedBuildingId: null,
  activeAvatarId: null,

  // Onboarding Modal state
  isOnboardingOpen: false,
  onboardingReason: '',
  pendingAction: null,

  // Confetti & Jumping Progress FX
  celebrationBurst: { id: 0, delta: 0, mode: 'vote' },

  // Live Activity Ticker Feed
  liveActivities: INITIAL_LIVE_ACTIVITIES,
  tickerIndex: 0,

  onlineCount: 1248,
  toast: null,

  // Core domain state
  activeEpisodeId: initialPersisted.activeEpisodeId,
  buildings: initialPersisted.buildings,
  episodes: initialPersisted.episodes,
  madingPosts: initialPersisted.madingPosts,
  facultyScores: initialPersisted.facultyScores,
  userVotes: initialPersisted.userVotes || {},
  lastBoostAt: initialPersisted.lastBoostAt || 0,
  studentProfile: initialPersisted.studentProfile,
  totalRegisteredStudents: initialPersisted.totalRegisteredStudents,

  // === ROUTING & SECRET /admin AUTH ===
  syncRouteFromLocation: () => {
    set({ isAdminRoute: checkInitialAdminRoute() });
  },

  navigateToAdmin: () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/admin');
    }
    set({ isAdminRoute: true, isCinematicMode: false, isWinnerModalOpen: false });
  },

  exitAdminRoute: (targetTab = 'peta') => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
    }
    set({ isAdminRoute: false, activeTab: targetTab });
  },

  verifyAdminPin: (pinInput) => {
    if ((pinInput || '').trim() === DEFAULT_ADMIN_PIN) {
      try {
        window.sessionStorage?.setItem(ADMIN_SESSION_KEY, '1');
      } catch {}
      set({ isAdminAuthenticated: true });
      get().showToast('Akses Dashboard Admin Kreator terbuka!', 'success');
      return true;
    }
    return false;
  },

  logoutAdmin: () => {
    try {
      window.sessionStorage?.removeItem(ADMIN_SESSION_KEY);
    } catch {}
    set({ isAdminAuthenticated: false });
    get().exitAdminRoute('peta');
    get().showToast('Dashboard Admin telah dikunci kembali.', 'info');
  },

  // === NAVIGATION ===
  setActiveTab: (tab) => {
    if (get().isAdminRoute) {
      get().exitAdminRoute(tab);
    }
    const hasProfile = Boolean(get().studentProfile);
    if (tab === 'ktm' && !hasProfile && !get().isCinematicMode) {
      set({
        activeTab: tab,
        isOnboardingOpen: true,
        onboardingReason: 'Daftar kilat < 10 detik tanpa email untuk cetak KTM & NIM resmimu!',
        pendingAction: null,
      });
      return;
    }
    set({ activeTab: tab });
  },

  openOnboarding: (reason = '', pendingAction = null) =>
    set({
      isOnboardingOpen: true,
      onboardingReason:
        reason ||
        'Isi identitas singkat (< 10 detik, tanpa email) biar aksimu tercatat resmi!',
      pendingAction,
    }),

  closeOnboarding: () =>
    set({
      isOnboardingOpen: false,
      onboardingReason: '',
      pendingAction: null,
    }),

  runWithIdentity: (reason, actionFn) => {
    if (get().studentProfile) {
      actionFn();
      return;
    }
    set({
      isOnboardingOpen: true,
      onboardingReason: reason,
      pendingAction: actionFn,
    });
  },

  selectBuilding: (buildingId) =>
    set((state) => ({
      selectedBuildingId: buildingId,
      focusedBuildingId: buildingId || state.focusedBuildingId,
      activeAvatarId: null,
    })),

  focusBuildingOnly: (buildingId) =>
    set({
      focusedBuildingId: buildingId,
      activeAvatarId: null,
    }),

  setActiveAvatar: (avatarId) => set({ activeAvatarId: avatarId }),

  setAdminOpen: (open) => {
    if (open) get().navigateToAdmin();
    else set({ isAdminOpen: false });
  },

  showToast: (message, tone = 'success') => {
    const id = Date.now();
    set({ toast: { id, message, tone } });
    setTimeout(() => {
      if (get().toast?.id === id) {
        set({ toast: null });
      }
    }, 3400);
  },

  clearToast: () => set({ toast: null }),

  tickOnlineCount: () =>
    set((state) => {
      const delta = Math.floor(Math.random() * 7) - 3;
      const next = Math.max(1190, Math.min(1340, state.onlineCount + delta));
      return { onlineCount: next };
    }),

  advanceTicker: () =>
    set((state) => ({
      tickerIndex: (state.tickerIndex + 1) % state.liveActivities.length,
    })),

  pushLiveActivity: ({ user, facultyId, action, emoji = '⚡' }) => {
    const fac =
      CAMPUS_FACULTIES.find((f) => f.id === facultyId) || CAMPUS_FACULTIES[0];
    const item = {
      id: `act-${Date.now()}`,
      user,
      faculty: fac.name,
      color: fac.color,
      action,
      emoji,
    };
    set((state) => ({
      liveActivities: [item, ...state.liveActivities.slice(0, 14)],
      tickerIndex: 0,
    }));
  },

  addFacultyPoints: (facultyId, bantuanDelta, addVoter = false) => {
    if (!facultyId) return;
    set((state) => {
      const current = state.facultyScores[facultyId] || {
        bantuan: 300,
        voters: 100,
      };
      return {
        facultyScores: {
          ...state.facultyScores,
          [facultyId]: {
            bantuan: current.bantuan + bantuanDelta,
            voters: current.voters + (addVoter ? 1 : 0),
          },
        },
      };
    });
  },

  // === VOTING & PROGRESS COLLABORATION ===
  castVote: (episodeId, optionId) => {
    const state = get();

    if (!state.studentProfile) {
      state.openOnboarding(
        'Daftar kilat dulu (< 10 detik) biar 1 Suara Utamamu menambah skor Fakultasmu!',
        () => get().castVote(episodeId, optionId)
      );
      return;
    }

    const targetEpisode = state.episodes.find((ep) => ep.id === episodeId);
    if (!targetEpisode) return;

    if (targetEpisode.progressCurrent >= targetEpisode.progressTarget) {
      state.showToast('Misi Episode ini sudah mencapai 100% (Misi Berhasil)!', 'info');
      return;
    }

    if (targetEpisode.votingLocked) {
      state.showToast('Voting episode ini sedang dikunci oleh kreator!', 'warning');
      return;
    }

    const existingVoteId = state.userVotes[episodeId];
    if (existingVoteId) {
      const prevOpt = targetEpisode.options.find((o) => o.id === existingVoteId);
      state.showToast(
        `Kuota 1 Suara Utama sudah dipakai di Opsi ${prevOpt?.code || ''}! Gunakan tombol "Bantu Dorong / Semangat" tiap 10 detik!`,
        'info'
      );
      return;
    }

    const prevRank = getContributionRank(state.studentProfile);
    const nextProgress = Math.min(
      targetEpisode.progressTarget,
      (targetEpisode.progressCurrent || 0) + MAIN_VOTE_PROGRESS_POINTS
    );
    const hitVictory = nextProgress >= targetEpisode.progressTarget;

    const updatedEpisodes = state.episodes.map((ep) => {
      if (ep.id !== episodeId) return ep;
      return {
        ...ep,
        progressCurrent: nextProgress,
        resolutionStatus: hitVictory ? 'MISI BERHASIL' : 'BELUM TERSELESAIKAN',
        options: ep.options.map((opt) =>
          opt.id === optionId ? { ...opt, votes: opt.votes + 1 } : opt
        ),
      };
    });

    const updatedBuildings = hitVictory
      ? state.buildings.map((b) =>
          targetEpisode.locationIds?.includes(b.id)
            ? { ...b, status: 'selesai' }
            : b
        )
      : state.buildings;

    const updatedUserVotes = { ...state.userVotes, [episodeId]: optionId };
    const updatedProfile = {
      ...state.studentProfile,
      votesCount: (state.studentProfile.votesCount || 0) + 1,
    };
    const newRank = getContributionRank(updatedProfile);
    const chosenOpt = targetEpisode.options.find((o) => o.id === optionId);

    set({
      episodes: updatedEpisodes,
      buildings: updatedBuildings,
      userVotes: updatedUserVotes,
      studentProfile: updatedProfile,
      celebrationBurst: {
        id: Date.now(),
        delta: MAIN_VOTE_PROGRESS_POINTS,
        mode: hitVictory ? 'victory' : 'vote',
      },
    });

    get().addFacultyPoints(updatedProfile.majorId, MAIN_VOTE_PROGRESS_POINTS, true);
    get().pushLiveActivity({
      user: updatedProfile.username,
      facultyId: updatedProfile.majorId,
      action: `baru memilih Opsi ${chosenOpt?.code}!`,
      emoji: '🗳️',
    });
    persistSlice(get());

    if (hitVictory) {
      state.showToast('🎉 100% TERCAPAI! MISI BERHASIL DISELESAIKAN WARGA KAMPUS!', 'success');
    } else if (newRank.level > prevRank.level) {
      state.showToast(
        `Suara Utama Opsi ${chosenOpt?.code} tercatat (+${MAIN_VOTE_PROGRESS_POINTS} Poin Fakultas)! Gelarmu naik jadi "${newRank.title}" ${newRank.emoji}`,
        'success'
      );
    } else {
      state.showToast(
        `Suara Utama Opsi ${chosenOpt?.code} masuk! (+${MAIN_VOTE_PROGRESS_POINTS} Bantuan untuk Fakultasmu)`,
        'success'
      );
    }
  },

  boostMissionProgress: (episodeId) => {
    const state = get();

    if (!state.studentProfile) {
      state.openOnboarding(
        'Daftar kilat (< 10 detik) untuk ikut menekan tombol Bantu Dorong bagi Fakultasmu!',
        () => get().boostMissionProgress(episodeId)
      );
      return false;
    }

    const targetEpisode = state.episodes.find((ep) => ep.id === episodeId);
    if (!targetEpisode) return false;

    if (targetEpisode.progressCurrent >= targetEpisode.progressTarget) {
      state.showToast('Target 100% sudah tercapai! Misi Berhasil!', 'info');
      return false;
    }

    const now = Date.now();
    const elapsed = now - (state.lastBoostAt || 0);
    if (elapsed < BOOST_COOLDOWN_MS) {
      const remainSec = Math.ceil((BOOST_COOLDOWN_MS - elapsed) / 1000);
      state.showToast(
        `Tunggu ${remainSec} detik lagi sebelum kirim dorongan semangat berikutnya!`,
        'warning'
      );
      return false;
    }

    const prevRank = getContributionRank(state.studentProfile);
    const nextProgress = Math.min(
      targetEpisode.progressTarget,
      (targetEpisode.progressCurrent || 0) + BOOST_PROGRESS_POINTS
    );
    const hitVictory = nextProgress >= targetEpisode.progressTarget;
    const userOptionId = state.userVotes[episodeId];

    const updatedEpisodes = state.episodes.map((ep) => {
      if (ep.id !== episodeId) return ep;
      return {
        ...ep,
        progressCurrent: nextProgress,
        resolutionStatus: hitVictory ? 'MISI BERHASIL' : 'BELUM TERSELESAIKAN',
        options: userOptionId
          ? ep.options.map((opt) =>
              opt.id === userOptionId ? { ...opt, votes: opt.votes + 1 } : opt
            )
          : ep.options,
      };
    });

    const updatedBuildings = hitVictory
      ? state.buildings.map((b) =>
          targetEpisode.locationIds?.includes(b.id)
            ? { ...b, status: 'selesai' }
            : b
        )
      : state.buildings;

    const updatedProfile = {
      ...state.studentProfile,
      boostsCount: (state.studentProfile.boostsCount || 0) + 1,
    };
    const newRank = getContributionRank(updatedProfile);

    set({
      episodes: updatedEpisodes,
      buildings: updatedBuildings,
      lastBoostAt: now,
      studentProfile: updatedProfile,
      celebrationBurst: {
        id: now,
        delta: BOOST_PROGRESS_POINTS,
        mode: hitVictory ? 'victory' : 'boost',
      },
    });

    get().addFacultyPoints(updatedProfile.majorId, BOOST_PROGRESS_POINTS, false);
    get().pushLiveActivity({
      user: updatedProfile.username,
      facultyId: updatedProfile.majorId,
      action: `mendorong semangat misi (+${BOOST_PROGRESS_POINTS} Bantuan)!`,
      emoji: '🔥',
    });
    persistSlice(get());

    if (hitVictory) {
      state.showToast('🎉 DORONGAN PENENTU! Progress mencapai 100% — MISI BERHASIL!', 'success');
    } else if (newRank.level > prevRank.level) {
      state.showToast(
        `Semangat terkirim (+${BOOST_PROGRESS_POINTS} Bantuan Fakultas)! Gelarmu naik jadi "${newRank.title}" ${newRank.emoji}`,
        'success'
      );
    } else {
      state.showToast(
        `🔥 Dorongan semangat masuk! +${BOOST_PROGRESS_POINTS} Bantuan untuk Fakultasmu!`,
        'success'
      );
    }
    return true;
  },

  simulateMissionComplete: (episodeId, complete = true) => {
    const state = get();
    const targetEpisode = state.episodes.find((ep) => ep.id === episodeId);
    if (!targetEpisode) return;

    const nextProgress = complete
      ? targetEpisode.progressTarget
      : targetEpisode.initialProgress || 3420;

    const updatedEpisodes = state.episodes.map((ep) => {
      if (ep.id !== episodeId) return ep;
      return {
        ...ep,
        progressCurrent: nextProgress,
        resolutionStatus: complete ? 'MISI BERHASIL' : 'BELUM TERSELESAIKAN',
      };
    });

    const updatedBuildings = state.buildings.map((b) => {
      if (!targetEpisode.locationIds?.includes(b.id)) return b;
      return { ...b, status: complete ? 'selesai' : 'darurat' };
    });

    set({
      episodes: updatedEpisodes,
      buildings: updatedBuildings,
      celebrationBurst: complete
        ? {
            id: Date.now(),
            delta: targetEpisode.progressTarget - (targetEpisode.progressCurrent || 0),
            mode: 'victory',
          }
        : state.celebrationBurst,
    });
    persistSlice(get());

    if (!state.isCinematicMode) {
      state.showToast(
        complete
          ? '🎉 Simulasi 100% Aktif: Banner "MISI BERHASIL" ditampilkan!'
          : '🔄 Progress dikembalikan ke kondisi aktif (Belum Terselesaikan).',
        complete ? 'success' : 'info'
      );
    }
  },

  // === TAHAP 6: PENGATURAN EPISODE TANPA KODE & PRESET SIAP KLIK ===
  applyEpisodePreset: (presetId) => {
    const preset = EPISODE_PRESETS.find((p) => p.presetId === presetId);
    if (!preset) return false;

    const state = get();
    const exists = state.episodes.some((ep) => ep.id === preset.episodeId);

    const updatedEpisodes = exists
      ? state.episodes.map((ep) => {
          if (ep.id === preset.episodeId) {
            return {
              ...ep,
              number: preset.number,
              title: preset.title,
              badge: preset.badge,
              videoHook: preset.videoHook,
              storySummary: preset.storySummary,
              locationIds: [...preset.locationIds],
              progressCurrent: preset.progressCurrent,
              progressTarget: preset.progressTarget,
              initialProgress: preset.progressCurrent,
              resolutionStatus: 'BELUM TERSELESAIKAN',
              status: 'active',
              options: preset.options.map((o) => ({ ...o })),
            };
          }
          return ep.status === 'active' ? { ...ep, status: 'upcoming' } : ep;
        })
      : state.episodes;

    const updatedBuildings = state.buildings.map((b) => {
      if (preset.locationIds.includes(b.id)) {
        return {
          ...b,
          status: 'darurat',
          alertBubble: preset.alertBubble || b.alertBubble,
        };
      }
      return b.status === 'darurat' ? { ...b, status: 'normal' } : b;
    });

    set({
      activeEpisodeId: preset.episodeId,
      episodes: updatedEpisodes,
      buildings: updatedBuildings,
      focusedBuildingId: preset.locationIds[0] || null,
    });
    persistSlice(get());
    state.showToast(`Preset "${preset.presetLabel}" berhasil diaktifkan!`, 'success');
    return true;
  },

  saveActiveEpisodeConfig: ({
    title,
    videoHook,
    storySummary,
    locationIds,
    alertBubble,
    progressCurrent,
    progressTarget,
    options,
  }) => {
    const state = get();
    const activeId = state.activeEpisodeId;
    const safeTarget = Math.max(100, Number(progressTarget) || 5000);
    const safeCurrent = Math.max(
      0,
      Math.min(safeTarget, Number(progressCurrent) || 0)
    );
    const isDone = safeCurrent >= safeTarget;
    const cleanZones =
      Array.isArray(locationIds) && locationIds.length > 0
        ? locationIds
        : ['gkb'];

    const updatedEpisodes = state.episodes.map((ep) => {
      if (ep.id !== activeId) return ep;
      return {
        ...ep,
        title: title.trim() || ep.title,
        badge: title.trim() || ep.badge,
        videoHook: videoHook?.trim() ?? ep.videoHook,
        storySummary: storySummary.trim() || ep.storySummary,
        locationIds: cleanZones,
        progressCurrent: safeCurrent,
        progressTarget: safeTarget,
        resolutionStatus: isDone ? 'MISI BERHASIL' : 'BELUM TERSELESAIKAN',
        options: ep.options.map((opt, idx) => {
          const edited = options?.[idx];
          if (!edited) return opt;
          return {
            ...opt,
            title: edited.title?.trim() || opt.title,
            description: edited.description?.trim() ?? opt.description,
            votes: Math.max(0, Number(edited.votes) ?? opt.votes),
          };
        }),
      };
    });

    const updatedBuildings = state.buildings.map((b) => {
      if (cleanZones.includes(b.id)) {
        return {
          ...b,
          status: isDone ? 'selesai' : 'darurat',
          alertBubble: alertBubble?.trim() || b.alertBubble,
        };
      }
      return b.status === 'darurat' ? { ...b, status: 'normal' } : b;
    });

    set({
      episodes: updatedEpisodes,
      buildings: updatedBuildings,
      focusedBuildingId: cleanZones[0] || null,
    });
    persistSlice(get());
    state.showToast('Pengaturan Episode berhasil disimpan ke Web Live!', 'success');
  },

  // === TAHAP 6: MODE REKAM TIKTOK (CINEMATIC RECORDING) ===
  startCinematicRecording: () => {
    const state = get();
    const activeEp =
      state.episodes.find((ep) => ep.id === state.activeEpisodeId) ||
      state.episodes[0];
    if (!activeEp) return;

    const target = activeEp.progressTarget || 5000;
    const startVal = Math.min(
      Math.floor(target * 0.78),
      activeEp.progressCurrent >= target
        ? Math.floor(target * 0.78)
        : activeEp.progressCurrent
    );

    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
      window.scrollTo({ top: 0, behavior: 'instant' });
    }

    // Step 1: Enter clean screen-recording view at ~78% progress (hiding all admin controls)
    set((s) => ({
      isAdminRoute: false,
      activeTab: 'misi',
      isCinematicMode: true,
      isWinnerModalOpen: false,
      toast: null,
      episodes: s.episodes.map((ep) =>
        ep.id === activeEp.id
          ? {
              ...ep,
              progressCurrent: startVal,
              resolutionStatus: 'BELUM TERSELESAIKAN',
            }
          : ep
      ),
    }));

    // Step 2: Animate progress bar surging smoothly to 100% + confetti explosion
    setTimeout(() => {
      if (!get().isCinematicMode) return;
      set((s) => ({
        episodes: s.episodes.map((ep) =>
          ep.id === activeEp.id
            ? {
                ...ep,
                progressCurrent: target,
                resolutionStatus: 'MISI BERHASIL',
              }
            : ep
        ),
        buildings: s.buildings.map((b) =>
          activeEp.locationIds?.includes(b.id)
            ? { ...b, status: 'selesai' }
            : b
        ),
        celebrationBurst: {
          id: Date.now(),
          delta: target - startVal,
          mode: 'victory',
        },
      }));
      persistSlice(get());
    }, 700);

    // Step 3: Pop up Dramatic Winner Result Modal ready for TikTok Episode 2 intro!
    setTimeout(() => {
      if (!get().isCinematicMode) return;
      set({
        isWinnerModalOpen: true,
        celebrationBurst: {
          id: Date.now(),
          delta: 0,
          mode: 'victory',
        },
      });
    }, 1750);
  },

  stopCinematicRecording: () => {
    set({
      isCinematicMode: false,
      isWinnerModalOpen: false,
    });
  },

  closeWinnerModalOnly: () => {
    set({ isWinnerModalOpen: false });
  },

  // === MADING KAMPUS & MODERASI (PIN KE ATAS / HAPUS) ===
  addMadingPost: ({
    content,
    category = 'Usul Solusi',
    stickyColor,
    authorOverride,
  }) => {
    const trimmed = content.trim().slice(0, 140);
    if (!trimmed) return false;

    const state = get();
    if (!state.studentProfile && !authorOverride) {
      state.openOnboarding(
        'Ambil KTM kilat (< 10 detik) biar sticky note-mu tampil pakai badge Fakultas resmi!',
        () => get().addMadingPost({ content: trimmed, category, stickyColor })
      );
      return false;
    }

    const profile = state.studentProfile;
    const prevRank = profile ? getContributionRank(profile) : null;

    const facultyObj = profile
      ? CAMPUS_FACULTIES.find((m) => m.id === profile.majorId)
      : null;
    const avatarObj = profile
      ? STUDENT_AVATARS.find((a) => a.id === profile.avatarId)
      : null;

    const rawAuthor = (profile?.username || authorOverride || 'warga.kampus').trim();
    const formattedAuthor = rawAuthor.startsWith('@') ? rawAuthor : `@${rawAuthor}`;

    const newPost = {
      id: `m-${Date.now()}`,
      author: formattedAuthor,
      nim: profile?.nim || 'TAMU-KAMPUS',
      facultyId: facultyObj?.id || 'ilkomp',
      major: facultyObj?.name || 'Warga TikTok',
      avatarEmoji: facultyObj?.icon || avatarObj?.emoji || '📣',
      category,
      content: trimmed,
      likes: 1,
      likedByMe: true,
      isPinned: false,
      createdAt: 'Baru saja',
      stickyColor:
        stickyColor ||
        STICKY_COLORS[Math.floor(Math.random() * STICKY_COLORS.length)],
      pinColor: PIN_COLORS[Math.floor(Math.random() * PIN_COLORS.length)],
    };

    const updatedProfile = profile
      ? { ...profile, postsCount: (profile.postsCount || 0) + 1 }
      : null;
    const newRank = updatedProfile ? getContributionRank(updatedProfile) : null;

    set({
      madingPosts: [newPost, ...state.madingPosts],
      studentProfile: updatedProfile,
    });

    if (profile?.majorId) {
      get().addFacultyPoints(profile.majorId, MADING_FACULTY_POINTS, false);
      get().pushLiveActivity({
        user: formattedAuthor,
        facultyId: profile.majorId,
        action: 'menempel pesan di Mading!',
        emoji: '📌',
      });
    }
    persistSlice(get());

    if (prevRank && newRank && newRank.level > prevRank.level) {
      state.showToast(
        `Sticky note tertempel (+${MADING_FACULTY_POINTS} Poin Fakultas) & Gelar naik jadi "${newRank.title}" ${newRank.emoji}!`,
        'success'
      );
    } else {
      state.showToast(
        `Sticky note tertempel di Mading Kampus! (+${MADING_FACULTY_POINTS} Poin Kekompakan Fakultas)`,
        'success'
      );
    }
    return true;
  },

  toggleLikePost: (postId) => {
    set((state) => {
      const madingPosts = state.madingPosts.map((post) => {
        if (post.id !== postId) return post;
        const nextLiked = !post.likedByMe;
        return {
          ...post,
          likedByMe: nextLiked,
          likes: nextLiked ? post.likes + 1 : Math.max(0, post.likes - 1),
        };
      });
      return { madingPosts };
    });
    persistSlice(get());
  },

  togglePinMadingPost: (postId) => {
    let pinnedState = false;
    set((state) => {
      const madingPosts = state.madingPosts.map((post) => {
        if (post.id !== postId) return post;
        pinnedState = !post.isPinned;
        return { ...post, isPinned: pinnedState };
      });
      return { madingPosts };
    });
    persistSlice(get());
    get().showToast(
      pinnedState
        ? '📌 Komentar dipin ke urutan teratas Mading (Siap Highlight Video)!'
        : 'Pin komentar dilepas.',
      'info'
    );
  },

  deleteMadingPost: (postId) => {
    set((state) => ({
      madingPosts: state.madingPosts.filter((post) => post.id !== postId),
    }));
    persistSlice(get());
    get().showToast('Komentar berhasil dihapus dari Mading Kampus.', 'warning');
  },

  registerStudent: ({
    username,
    displayName,
    majorId = 'teknik',
    avatarId = 'skripsi',
    avatarBg,
  }) => {
    const state = get();
    const rawTrimmed = (username || '').trim();
    if (!rawTrimmed) return false;

    const cleanHandle = rawTrimmed
      .replace(/^@+/, '')
      .replace(/\s+/g, '.')
      .toLowerCase();
    if (!cleanHandle) return false;

    const existing = state.studentProfile;
    const isNew = !existing;
    const nim = existing?.nim || campusService.generateNim();

    const selectedAvatar =
      STUDENT_AVATARS.find((a) => a.id === avatarId) || STUDENT_AVATARS[0];
    const resolvedBg =
      avatarBg || existing?.avatarBg || selectedAvatar.defaultBg || '#FEF08A';

    const studentProfile = {
      nim,
      username: `@${cleanHandle}`,
      displayName: deriveDisplayName(rawTrimmed, displayName),
      majorId,
      avatarId: selectedAvatar.id,
      avatarBg: resolvedBg,
      joinedAt:
        existing?.joinedAt ||
        new Intl.DateTimeFormat('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }).format(new Date()),
      votesCount: existing?.votesCount ?? Object.keys(state.userVotes).length,
      postsCount: existing?.postsCount ?? 0,
      boostsCount: existing?.boostsCount ?? 0,
    };

    const callback = state.pendingAction;

    set({
      studentProfile,
      totalRegisteredStudents: isNew
        ? state.totalRegisteredStudents + 1
        : state.totalRegisteredStudents,
      isOnboardingOpen: false,
      onboardingReason: '',
      pendingAction: null,
    });

    if (isNew) {
      get().pushLiveActivity({
        user: `@${cleanHandle}`,
        facultyId: majorId,
        action: `baru bergabung ke Fakultas ${
          CAMPUS_FACULTIES.find((f) => f.id === majorId)?.name || 'Kampus'
        }!`,
        emoji: '🎓',
      });
    }
    persistSlice(get());

    if (callback) {
      setTimeout(() => {
        callback();
      }, 40);
    } else {
      state.showToast(
        isNew
          ? `Resmi terdaftar! NIM kamu: ${nim} (Maba Baru 🌱)`
          : 'Kartu KTM Digital kamu berhasil diperbarui!',
        'success'
      );
    }
    return true;
  },

  setActiveEpisode: (episodeId) => {
    const state = get();
    const targetEp = state.episodes.find((ep) => ep.id === episodeId);
    if (!targetEp) return;

    const updatedEpisodes = state.episodes.map((ep) => {
      if (ep.id === episodeId) return { ...ep, status: 'active' };
      if (ep.status === 'active') return { ...ep, status: 'upcoming' };
      return ep;
    });

    const updatedBuildings = state.buildings.map((b) => {
      if (targetEp.locationIds?.includes(b.id)) {
        return {
          ...b,
          status:
            targetEp.progressCurrent >= targetEp.progressTarget
              ? 'selesai'
              : 'darurat',
        };
      }
      return b.status === 'darurat' ? { ...b, status: 'normal' } : b;
    });

    set({
      activeEpisodeId: episodeId,
      episodes: updatedEpisodes,
      buildings: updatedBuildings,
      focusedBuildingId: targetEp.locationIds?.[0] || null,
    });
    persistSlice(get());
    state.showToast(
      `Episode aktif pindah ke Episode ${targetEp.number}! Data KTM warga tetap tersimpan.`,
      'info'
    );
  },

  updateBuildingStatus: (buildingId, status) => {
    set((state) => ({
      buildings: state.buildings.map((b) =>
        b.id === buildingId ? { ...b, status } : b
      ),
    }));
    persistSlice(get());
    get().showToast('Status zona di Peta Kampus diperbarui!', 'info');
  },

  toggleEpisodeLock: (episodeId) => {
    set((state) => ({
      episodes: state.episodes.map((ep) =>
        ep.id === episodeId ? { ...ep, votingLocked: !ep.votingLocked } : ep
      ),
    }));
    persistSlice(get());
    get().showToast('Status kunci voting diperbarui!', 'info');
  },

  resetDemoData: () => {
    const fresh = campusService.resetAllData();
    set({
      activeEpisodeId: fresh.activeEpisodeId,
      buildings: fresh.buildings,
      episodes: fresh.episodes,
      madingPosts: fresh.madingPosts,
      facultyScores: fresh.facultyScores,
      userVotes: fresh.userVotes,
      lastBoostAt: 0,
      studentProfile: fresh.studentProfile,
      totalRegisteredStudents: fresh.totalRegisteredStudents,
      selectedBuildingId: null,
      focusedBuildingId: null,
      activeAvatarId: null,
      isOnboardingOpen: false,
      pendingAction: null,
      isCinematicMode: false,
      isWinnerModalOpen: false,
      liveActivities: INITIAL_LIVE_ACTIVITIES,
      tickerIndex: 0,
    });
    get().showToast('Seluruh data demo & KTM lokal berhasil di-reset.', 'info');
  },
}));
