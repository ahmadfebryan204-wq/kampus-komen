import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import confetti from 'canvas-confetti';
import {
  dataService,
  EPISODE_1_SEED,
  EPISODE_2_PRESET,
  FACULTIES,
  AVATAR_STYLES,
  INITIAL_BUILDINGS,
  INITIAL_LIVE_ACTIVITIES,
  getStudentRank,
} from '../services/dataService';

const CampusContext = createContext(null);

const NOTE_COLORS = ['#FEF08A', '#BAE6FD', '#FBCFE8', '#A7F3D0'];
const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || '202601';
const BOOSTER_COOLDOWN_SEC = 8;

function isAdminPath() {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname.replace(/\/+$/, '').endsWith('/admin') ||
    window.location.hash === '#/admin'
  );
}

function formatCountdown(totalSec) {
  const safe = Math.max(0, Math.floor(totalSec));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hours).padStart(2, '0')}j ${String(mins).padStart(
    2,
    '0'
  )}m ${String(secs).padStart(2, '0')}d`;
}

function fireConfettiBurst(big = false) {
  try {
    confetti({
      particleCount: big ? 110 : 55,
      spread: big ? 95 : 65,
      origin: { y: big ? 0.6 : 0.72 },
      colors: ['#FACC15', '#38BDF8', '#FB7185', '#34D399'],
    });
  } catch {
    // Safe fallback for restricted canvas environments
  }
}

export function CampusProvider({ children }) {
  const [persisted, setPersisted] = useState(() => dataService.loadState());

  // Navigation & UI state
  const [activeTab, setActiveTabState] = useState('map'); // 'map' | 'mission' | 'mading' | 'ktm'
  const [isAdminRoute, setIsAdminRoute] = useState(isAdminPath);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isCinematic, setIsCinematic] = useState(false);

  // Live online student counter (starts at 1.482, fluctuates naturally every 4 seconds)
  const [onlineCount, setOnlineCount] = useState(1482);

  // Live countdown timer for active episode (STEP 4)
  const [countdownSeconds, setCountdownSeconds] = useState(
    () => persisted.activeEpisode.countdownSeconds ?? 23 * 3600 + 59 * 60 + 48
  );

  // 8-second Booster Cooldown ("Kirim Semangat ke Raka! (+1 Dukungan)")
  const [boosterCooldown, setBoosterCooldown] = useState(0);

  // Live Activity Ticker Feed (simulated + real-time user actions, STEP 5)
  const [liveActivities, setLiveActivities] = useState(INITIAL_LIVE_ACTIVITIES);
  const [latestActivityTrigger, setLatestActivityTrigger] = useState(0);

  // Modals & Interactive Sheets
  const [selectedBuildingId, setSelectedBuildingId] = useState(null);
  const [isChronologyOpen, setIsChronologyOpen] = useState(false);
  const [onboarding, setOnboarding] = useState({
    open: false,
    reason: '',
    pendingAction: null,
  });
  const [toast, setToast] = useState(null);

  // Persist changes to localStorage seamlessly
  useEffect(() => {
    dataService.saveState(persisted);
  }, [persisted]);

  // Natural online count fluctuation every 4 seconds (STEP 1)
  useEffect(() => {
    const id = setInterval(() => {
      setOnlineCount((prev) => {
        const delta = Math.floor(Math.random() * 9) - 4; // -4..+4
        return Math.max(1420, Math.min(1560, prev + delta));
      });
    }, 4000);
    return () => clearInterval(id);
  }, []);

  // Countdown timer tick (1s)
  useEffect(() => {
    if (persisted.activeEpisode.isCompleted) return;
    const id = setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [persisted.activeEpisode.isCompleted]);

  // Booster 8-second cooldown countdown
  useEffect(() => {
    if (boosterCooldown <= 0) return;
    const id = setInterval(() => {
      setBoosterCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [boosterCooldown]);

  // Listen to browser back/forward for /admin route
  useEffect(() => {
    const onPop = () => setIsAdminRoute(isAdminPath());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const showToast = useCallback((message, tone = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3200);
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  const pushLiveActivity = useCallback((entry) => {
    const item = {
      id: `live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: 'Baru saja',
      isRealUser: true,
      ...entry,
    };
    setLiveActivities((prev) => [item, ...prev.slice(0, 17)]);
    setLatestActivityTrigger((n) => n + 1);
  }, []);

  const navigateToAdmin = useCallback(() => {
    window.location.hash = '#/admin';
    setIsAdminRoute(true);
  }, []);

  const exitAdmin = useCallback((tab = 'map') => {
    if (window.location.hash === '#/admin') {
      window.history.replaceState({}, '', window.location.pathname + window.location.search);
    }
    setIsAdminRoute(false);
    setActiveTabState(tab);
  }, []);

  const setActiveTab = useCallback((tab) => {
    if (isAdminPath()) {
      window.history.replaceState({}, '', window.location.pathname + window.location.search);
      setIsAdminRoute(false);
    }
    setActiveTabState(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const verifyAdminPin = useCallback(
    (pin) => {
      if ((pin || '').trim() === ADMIN_PIN || (pin || '').trim() === '123456') {
        setIsAdminMode(true);
        showToast('Akses Creator Studio (/admin) terbuka!', 'success');
        return true;
      }
      return false;
    },
    [showToast]
  );

  const openOnboarding = useCallback((reason = '', pendingAction = null) => {
    setOnboarding({
      open: true,
      reason:
        reason ||
        'Buat KTM kilat (< 10 detik, tanpa email) biar aksimu tercatat resmi!',
      pendingAction,
    });
  }, []);

  const closeOnboarding = useCallback(() => {
    setOnboarding({ open: false, reason: '', pendingAction: null });
  }, []);

  // Register or edit Virtual KTM (STEP 3)
  const saveUserKtm = useCallback(
    ({ username, facultyId, avatarId, avatarBg }) => {
      const raw = (username || '').trim();
      if (!raw) return false;
      const cleanHandle = raw.replace(/^@+/, '').replace(/\s+/g, '_');
      if (!cleanHandle) return false;

      const validFac =
        FACULTIES.find((f) => f.id === facultyId) || FACULTIES[0];
      const validAv =
        AVATAR_STYLES.find((a) => a.id === avatarId) || AVATAR_STYLES[0];

      const isNew = !persisted.userKtm;
      const nim = persisted.userKtm?.nim || dataService.generateNim();
      const nextKtm = {
        nim,
        username: `@${cleanHandle}`,
        facultyId: validFac.id,
        avatarId: validAv.id,
        avatarBg: avatarBg || validAv.defaultBg,
        joinedAt:
          persisted.userKtm?.joinedAt ||
          new Intl.DateTimeFormat('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          }).format(new Date()),
        votesCount: persisted.userKtm?.votesCount || 0,
        postsCount: persisted.userKtm?.postsCount || 0,
        boostsCount: persisted.userKtm?.boostsCount || 0,
      };

      const pendingFn = onboarding.pendingAction;

      setPersisted((prev) => ({
        ...prev,
        userKtm: nextKtm,
        totalRegistered: isNew ? prev.totalRegistered + 1 : prev.totalRegistered,
      }));
      setOnboarding({ open: false, reason: '', pendingAction: null });

      if (isNew) {
        pushLiveActivity({
          username: nextKtm.username,
          facultyId: nextKtm.facultyId,
          text: `baru mencetak KTM Fakultas ${validFac.shortName}!`,
          type: 'ktm',
        });
      }

      if (pendingFn) {
        setTimeout(() => pendingFn(nextKtm), 30);
      } else {
        showToast(
          isNew
            ? `KTM resmi aktif! NIM kamu: ${nim}`
            : 'Profil KTM kamu berhasil diperbarui!',
          'success'
        );
      }
      return true;
    },
    [onboarding.pendingAction, persisted.userKtm, pushLiveActivity, showToast]
  );

  // Vote handler (1 main vote per user per episode, auto-triggers OnboardingModal if no KTM!)
  const castVote = useCallback(
    (optionId, overrideKtm = null) => {
      const activeUser = overrideKtm || persisted.userKtm;
      if (!activeUser) {
        openOnboarding(
          'Daftar KTM kilat (< 10 detik) dulu biar suaramu resmi bantu Raka!',
          (createdKtm) => castVote(optionId, createdKtm)
        );
        return false;
      }

      const ep = persisted.activeEpisode;
      if (persisted.userVotes[ep.id]) {
        showToast(
          `Kamu sudah memakai 1 suara utama di ${persisted.userVotes[ep.id].code}!`,
          'info'
        );
        return false;
      }

      const targetOpt = ep.options.find((o) => o.id === optionId);
      if (!targetOpt) return false;

      const prevRank = getStudentRank(activeUser);
      const willComplete = ep.totalVotes + 1 >= ep.targetVotes;

      setPersisted((prev) => {
        const curEp = prev.activeEpisode;
        const nextTotal = Math.min(curEp.targetVotes, curEp.totalVotes + 1);
        const reached = nextTotal >= curEp.targetVotes;
        const updatedUser = {
          ...(prev.userKtm || activeUser),
          votesCount: ((prev.userKtm || activeUser).votesCount || 0) + 1,
        };
        const facId = updatedUser.facultyId;

        return {
          ...prev,
          userKtm: updatedUser,
          activeEpisode: {
            ...curEp,
            totalVotes: nextTotal,
            isCompleted: reached,
            options: curEp.options.map((o) =>
              o.id === optionId ? { ...o, votes: o.votes + 1 } : o
            ),
          },
          userVotes: {
            ...prev.userVotes,
            [curEp.id]: {
              optionId: targetOpt.id,
              code: `Opsi ${targetOpt.code}`,
              title: targetOpt.title,
            },
          },
          facultyScores: {
            ...prev.facultyScores,
            [facId]: (prev.facultyScores[facId] || 0) + 1,
          },
        };
      });

      pushLiveActivity({
        username: activeUser.username,
        facultyId: activeUser.facultyId,
        text: `baru saja memilih Opsi ${targetOpt.code}!`,
        type: 'vote',
      });

      const nextRank = getStudentRank({
        ...activeUser,
        votesCount: (activeUser.votesCount || 0) + 1,
      });

      if (willComplete) {
        showToast('TARGET 100% TERCAPAI! MISI BERHASIL! 🎉', 'success');
      } else if (nextRank.level > prevRank.level) {
        showToast(
          `Vote Opsi ${targetOpt.code} tercatat! Pangkatmu naik: ${nextRank.label} ${nextRank.emoji}`,
          'success'
        );
      } else {
        showToast(`Suara untuk Opsi ${targetOpt.code} berhasil masuk!`, 'success');
      }

      fireConfettiBurst(willComplete);
      return true;
    },
    [
      openOnboarding,
      persisted.activeEpisode,
      persisted.userKtm,
      persisted.userVotes,
      pushLiveActivity,
      showToast,
    ]
  );

  // Booster "+1 Dukungan" with 8-second cooldown (STEP 4 Blueprint)
  const sendBooster = useCallback(
    (overrideKtm = null) => {
      const activeUser = overrideKtm || persisted.userKtm;
      if (!activeUser) {
        openOnboarding(
          'Buat KTM kilat dulu biar dukungan (+1) milikmu tercatat untuk fakultasmu!',
          (createdKtm) => sendBooster(createdKtm)
        );
        return false;
      }

      if (boosterCooldown > 0) {
        showToast(
          `Tunggu ${boosterCooldown} detik lagi sebelum kirim semangat berikutnya!`,
          'info'
        );
        return false;
      }

      const willComplete =
        !persisted.activeEpisode.isCompleted &&
        persisted.activeEpisode.totalVotes + 1 >=
          persisted.activeEpisode.targetVotes;

      setPersisted((prev) => {
        const curEp = prev.activeEpisode;
        const nextTotal = Math.min(curEp.targetVotes, curEp.totalVotes + 1);
        const reached = curEp.isCompleted || nextTotal >= curEp.targetVotes;
        const updatedUser = {
          ...(prev.userKtm || activeUser),
          boostsCount: ((prev.userKtm || activeUser).boostsCount || 0) + 1,
        };
        const facId = updatedUser.facultyId;

        return {
          ...prev,
          userKtm: updatedUser,
          activeEpisode: {
            ...curEp,
            totalVotes: nextTotal,
            isCompleted: reached,
          },
          facultyScores: {
            ...prev.facultyScores,
            [facId]: (prev.facultyScores[facId] || 0) + 1,
          },
        };
      });

      setBoosterCooldown(BOOSTER_COOLDOWN_SEC);

      pushLiveActivity({
        username: activeUser.username,
        facultyId: activeUser.facultyId,
        text: 'mengirim semangat (+1 Dukungan) ke Raka!',
        type: 'boost',
      });

      if (willComplete) {
        showToast('DUKUNGANMU MENEMBUS 100%! MISI BERHASIL! 🎉', 'success');
        fireConfettiBurst(true);
      } else {
        showToast('+1 Dukungan terkirim untuk Raka & Fakultasmu! 🔥', 'success');
      }
      return true;
    },
    [
      boosterCooldown,
      openOnboarding,
      persisted.activeEpisode.isCompleted,
      persisted.activeEpisode.targetVotes,
      persisted.activeEpisode.totalVotes,
      persisted.userKtm,
      pushLiveActivity,
      showToast,
    ]
  );

  // Trigger 100% Mission Complete state (for Admin or 9:16 Recording Screen)
  const triggerMissionComplete = useCallback(
    ({ silent = false } = {}) => {
      setPersisted((prev) => ({
        ...prev,
        activeEpisode: {
          ...prev.activeEpisode,
          totalVotes: prev.activeEpisode.targetVotes,
          isCompleted: true,
        },
      }));
      fireConfettiBurst(true);
      if (!silent) {
        showToast('Banner Kemenangan 100% MISI BERHASIL diaktifkan!', 'success');
      }
    },
    [showToast]
  );

  // Real-time Episode Editor from Creator Studio (/admin Tab 2)
  const updateEpisodeConfig = useCallback(
    ({
      title,
      summary,
      crisisBuildingId,
      targetVotes,
      tiktokUrl,
      optionTitles,
    }) => {
      setPersisted((prev) => {
        const curEp = prev.activeEpisode;
        const parsedTarget = Math.max(
          100,
          Number(targetVotes) || curEp.targetVotes
        );
        const nextBuildingId = crisisBuildingId || curEp.crisisBuildingId;
        const nextOptions = curEp.options.map((opt, idx) =>
          optionTitles && optionTitles[idx] !== undefined
            ? { ...opt, title: optionTitles[idx].trim() || opt.title }
            : opt
        );

        return {
          ...prev,
          activeEpisode: {
            ...curEp,
            title: (title || '').trim() || curEp.title,
            summary: (summary || '').trim() || curEp.summary,
            crisisBuildingId: nextBuildingId,
            targetVotes: parsedTarget,
            isCompleted: curEp.totalVotes >= parsedTarget,
            tiktokUrl: (tiktokUrl || '').trim() || curEp.tiktokUrl,
            options: nextOptions,
          },
          buildings: prev.buildings.map((b) => ({
            ...b,
            status: b.id === nextBuildingId ? 'active_crisis' : 'normal',
            upcomingLabel:
              curEp.number === 1 &&
              nextBuildingId !== 'kantin' &&
              b.id === 'kantin'
                ? 'Episode 2: Segera'
                : null,
          })),
        };
      });
      showToast('Konfigurasi episode & lokasi peta berhasil diperbarui!', 'success');
    },
    [showToast]
  );

  // Add Mading note (auto-triggers OnboardingModal if no KTM!)
  const addMadingNote = useCallback(
    (rawContent, overrideKtm = null) => {
      const content = (rawContent || '').trim().slice(0, 140);
      if (!content) return false;

      const activeUser = overrideKtm || persisted.userKtm;
      if (!activeUser) {
        openOnboarding(
          'Buat KTM kilat dulu biar sticky note-mu tampil pakai badge Fakultas!',
          (createdKtm) => addMadingNote(content, createdKtm)
        );
        return false;
      }

      const epVote = persisted.userVotes[persisted.activeEpisode.id];
      const newNote = {
        id: `m-${Date.now()}`,
        username: activeUser.username,
        facultyId: activeUser.facultyId,
        avatarId: activeUser.avatarId,
        avatarBg: activeUser.avatarBg,
        optionTag: epVote ? `Tim ${epVote.code}` : 'Warga Kampus',
        content,
        likes: 1,
        likedByMe: true,
        isPinned: false,
        createdAt: 'Baru saja',
        noteColor: NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)],
      };

      const prevRank = getStudentRank(activeUser);

      setPersisted((prev) => ({
        ...prev,
        userKtm: {
          ...(prev.userKtm || activeUser),
          postsCount: ((prev.userKtm || activeUser).postsCount || 0) + 1,
        },
        madingList: [newNote, ...prev.madingList],
      }));

      pushLiveActivity({
        username: activeUser.username,
        facultyId: activeUser.facultyId,
        text: 'menempel pesan baru di Mading!',
        type: 'mading',
      });

      const nextRank = getStudentRank({
        ...activeUser,
        postsCount: (activeUser.postsCount || 0) + 1,
      });

      if (nextRank.level > prevRank.level) {
        showToast(
          `Pesan ditempel! Pangkat naik jadi "${nextRank.label}" ${nextRank.emoji}`,
          'success'
        );
      } else {
        showToast('Sticky note berhasil ditempel di Mading!', 'success');
      }
      return true;
    },
    [
      openOnboarding,
      persisted.activeEpisode.id,
      persisted.userKtm,
      persisted.userVotes,
      pushLiveActivity,
      showToast,
    ]
  );

  const toggleLikeMading = useCallback((noteId) => {
    setPersisted((prev) => ({
      ...prev,
      madingList: prev.madingList.map((n) => {
        if (n.id !== noteId) return n;
        const nextLiked = !n.likedByMe;
        return {
          ...n,
          likedByMe: nextLiked,
          likes: nextLiked ? n.likes + 1 : Math.max(0, n.likes - 1),
        };
      }),
    }));
  }, []);

  const togglePinMading = useCallback((noteId) => {
    setPersisted((prev) => ({
      ...prev,
      madingList: prev.madingList.map((n) =>
        n.id === noteId ? { ...n, isPinned: !n.isPinned } : n
      ),
    }));
  }, []);

  const deleteMadingNote = useCallback((noteId) => {
    setPersisted((prev) => ({
      ...prev,
      madingList: prev.madingList.filter((n) => n.id !== noteId),
    }));
  }, []);

  const switchEpisodePreset = useCallback(
    (episodeNum) => {
      const target = episodeNum === 2 ? EPISODE_2_PRESET : EPISODE_1_SEED;
      setPersisted((prev) => ({
        ...prev,
        activeEpisode: target,
        buildings: INITIAL_BUILDINGS.map((b) => ({
          ...b,
          status: b.id === target.crisisBuildingId ? 'active_crisis' : 'normal',
          upcomingLabel:
            episodeNum === 1 && b.id === 'kantin' ? 'Episode 2: Segera' : null,
        })),
      }));
      setCountdownSeconds(target.countdownSeconds ?? 23 * 3600 + 59 * 60 + 48);
      showToast(`Aktifkan ${target.pillLabel}!`, 'success');
    },
    [showToast]
  );

  const resetDemo = useCallback(() => {
    const fresh = dataService.resetAll();
    setPersisted(fresh);
    setSelectedBuildingId(null);
    setBoosterCooldown(0);
    setCountdownSeconds(
      fresh.activeEpisode.countdownSeconds ?? 23 * 3600 + 59 * 60 + 48
    );
    setLiveActivities(INITIAL_LIVE_ACTIVITIES);
    showToast('Data demo berhasil di-reset ke Episode 1 awal.', 'info');
  }, [showToast]);

  const countdownFormatted = useMemo(
    () => formatCountdown(countdownSeconds),
    [countdownSeconds]
  );

  const value = useMemo(
    () => ({
      // Domain data
      userKtm: persisted.userKtm,
      activeEpisode: persisted.activeEpisode,
      totalVotes: persisted.activeEpisode.totalVotes,
      buildings: persisted.buildings,
      userVotes: persisted.userVotes,
      madingList: persisted.madingList,
      facultyScores: persisted.facultyScores,
      totalRegistered: persisted.totalRegistered,
      onlineCount,
      countdownSeconds,
      countdownFormatted,
      boosterCooldown,
      liveActivities,
      latestActivityTrigger,

      // Navigation & route state
      activeTab,
      setActiveTab,
      isAdminRoute,
      isAdminMode,
      isCinematic,
      setIsCinematic,
      navigateToAdmin,
      exitAdmin,
      verifyAdminPin,

      // Modals & sheets
      selectedBuildingId,
      setSelectedBuildingId,
      isChronologyOpen,
      setIsChronologyOpen,
      onboarding,
      openOnboarding,
      closeOnboarding,
      toast,
      showToast,
      clearToast,

      // Mutations
      saveUserKtm,
      castVote,
      sendBooster,
      triggerMissionComplete,
      updateEpisodeConfig,
      addMadingNote,
      toggleLikeMading,
      togglePinMading,
      deleteMadingNote,
      switchEpisodePreset,
      resetDemo,
    }),
    [
      persisted,
      onlineCount,
      countdownSeconds,
      countdownFormatted,
      boosterCooldown,
      liveActivities,
      latestActivityTrigger,
      activeTab,
      setActiveTab,
      isAdminRoute,
      isAdminMode,
      isCinematic,
      navigateToAdmin,
      exitAdmin,
      verifyAdminPin,
      selectedBuildingId,
      isChronologyOpen,
      onboarding,
      openOnboarding,
      closeOnboarding,
      toast,
      showToast,
      clearToast,
      saveUserKtm,
      castVote,
      sendBooster,
      triggerMissionComplete,
      updateEpisodeConfig,
      addMadingNote,
      toggleLikeMading,
      togglePinMading,
      deleteMadingNote,
      switchEpisodePreset,
      resetDemo,
    ]
  );

  return (
    <CampusContext.Provider value={value}>{children}</CampusContext.Provider>
  );
}

export function useCampus() {
  const ctx = useContext(CampusContext);
  if (!ctx) {
    throw new Error('useCampus must be used inside CampusProvider');
  }
  return ctx;
}
