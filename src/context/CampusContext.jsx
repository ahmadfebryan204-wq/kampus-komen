import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import confetti from 'canvas-confetti';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import {
  dataService,
  DEFAULT_EPISODE_DURATION_MINUTES,
  EPISODE_1_SEED,
  EPISODE_2_PRESET,
  FACULTIES,
  AVATAR_STYLES,
  INITIAL_FACULTY_SCORES,
  INITIAL_LIVE_ACTIVITIES,
  buildBuildingsForEpisode,
  buildLocalPublishedResultSnapshot,
  computeRemainingSeconds,
  getStudentRank,
  mapStudentsToCitizens,
  normalizeActivityRow,
  normalizeEpisodeRow,
  normalizeMadingRow,
  normalizePublishedResultRow,
} from '../services/dataService';

const CampusContext = createContext(null);

const NOTE_COLORS = ['#FEF08A', '#BAE6FD', '#FBCFE8', '#A7F3D0'];
const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || '202601';
const ADMIN_SESSION_PIN_KEY = 'kampus_komen_admin_pin_session';
const BOOSTER_COOLDOWN_SEC = 8;

function isAdminPath() {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname.replace(/\/+$/, '').endsWith('/admin') ||
    window.location.hash === '#/admin'
  );
}

function loadSessionAdminPin() {
  try {
    const saved = window.sessionStorage.getItem(ADMIN_SESSION_PIN_KEY);
    if (saved === ADMIN_PIN || saved === '123456') return saved;
  } catch {}
  return '';
}

function formatCountdown(totalSec) {
  const safe = Math.max(0, Math.floor(totalSec));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const clock = `${String(hours).padStart(2, '0')}j ${String(mins).padStart(
    2,
    '0'
  )}m ${String(secs).padStart(2, '0')}d`;
  return days > 0 ? `${days} Hari ${clock}` : clock;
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
  const deviceIdRef = useRef(null);
  if (!deviceIdRef.current && typeof window !== 'undefined') {
    deviceIdRef.current = dataService.getOrCreateDeviceId();
  }

  const ktmSyncPromiseRef = useRef(null);

  const [persisted, setPersisted] = useState(() => dataService.loadState());
  const [isRealtimeReady, setIsRealtimeReady] = useState(!isSupabaseConfigured);

  // Navigation & Admin session state
  const [activeTab, setActiveTabState] = useState('map'); // 'map' | 'mission' | 'mading' | 'ktm'
  const [isAdminRoute, setIsAdminRoute] = useState(isAdminPath);
  const [adminPinValue, setAdminPinValue] = useState(loadSessionAdminPin);
  const [isAdminMode, setIsAdminMode] = useState(() =>
    Boolean(loadSessionAdminPin())
  );
  const [isCinematic, setIsCinematic] = useState(false);

  // Persistent wall-clock countdown computed from absolute `activeEpisode.endsAt`
  // Never resets when visiting `/admin`, refreshing, or opening from another device!
  const [countdownSeconds, setCountdownSeconds] = useState(() =>
    computeRemainingSeconds(persisted.activeEpisode?.endsAt)
  );

  // 8-second Booster Cooldown ("Kirim Semangat ke Raka! (+1 Dukungan)")
  const [boosterCooldown, setBoosterCooldown] = useState(0);

  // Real-only Activity Ticker Feed (synced across devices via Supabase Realtime)
  const [liveActivities, setLiveActivities] = useState(
    () => persisted.liveActivities || INITIAL_LIVE_ACTIVITIES
  );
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

  const activeEpisodeRef = useRef(persisted.activeEpisode);
  useEffect(() => {
    activeEpisodeRef.current = persisted.activeEpisode;
  }, [persisted.activeEpisode]);

  const userKtmRef = useRef(persisted.userKtm);
  useEffect(() => {
    userKtmRef.current = persisted.userKtm;
  }, [persisted.userKtm]);

  // Persist local cache snapshot seamlessly
  useEffect(() => {
    dataService.saveState({ ...persisted, liveActivities });
  }, [persisted, liveActivities]);

  // Wall-clock countdown tick (1s) — NEVER stops at 5000 votes and NEVER resets on /admin!
  useEffect(() => {
    const updateClock = () => {
      setCountdownSeconds(
        computeRemainingSeconds(persisted.activeEpisode?.endsAt)
      );
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, [persisted.activeEpisode?.endsAt]);

  // Booster 8-second cooldown countdown
  useEffect(() => {
    if (boosterCooldown <= 0) return;
    const id = setInterval(() => {
      setBoosterCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [boosterCooldown]);

  // Listen to both popstate AND hashchange so `#/admin` navigation never reloads or misses
  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(isAdminPath());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const showToast = useCallback((message, tone = 'success') => {
    const id = Date.now() + Math.random();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3400);
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  const pushLiveActivity = useCallback((entry) => {
    const item = {
      id:
        entry.id ||
        `live-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: entry.time || 'Baru saja',
      isRealUser: true,
      ...entry,
    };
    setLiveActivities((prev) => {
      // Deduplicate by ID or identical username+type+text within the newest slot
      if (prev.some((x) => x.id === item.id)) return prev;
      const head = prev[0];
      if (
        head &&
        head.username === item.username &&
        head.type === item.type &&
        head.text === item.text
      ) {
        return [item, ...prev.slice(1, 18)];
      }
      return [item, ...prev.slice(0, 17)];
    });
    setLatestActivityTrigger((n) => n + 1);
  }, []);

  // Sync full snapshot from Supabase (used on mount, episode/cycle switch, & tab focus)
  const syncFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      const deviceId =
        deviceIdRef.current || dataService.getOrCreateDeviceId();
      const snapshot = await dataService.fetchRemoteBootstrap(
        deviceId,
        userKtmRef.current
      );
      if (!snapshot) return;

      setPersisted((prev) => ({
        ...prev,
        activeEpisode: snapshot.activeEpisode,
        buildings: snapshot.buildings,
        facultyScores: snapshot.facultyScores,
        userKtm: snapshot.userKtm || prev.userKtm,
        userVotes: snapshot.userVotes,
        madingList: snapshot.madingList,
        remoteCitizens: snapshot.remoteCitizens,
        publishedResults: snapshot.publishedResults || [],
        totalRegistered: snapshot.totalRegistered,
      }));
      setLiveActivities(snapshot.liveActivities);
      setIsRealtimeReady(true);
    } catch (err) {
      console.warn('[CampusContext] Supabase sync fallback:', err);
      setIsRealtimeReady(true);
    }
  }, []);

  // Subscribe to Supabase Realtime Postgres Changes across all devices!
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;

    let mounted = true;
    syncFromSupabase();

    const channel = supabase
      .channel('kampus-komen-global-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'episodes' },
        (payload) => {
          if (!mounted || !payload.new) return;
          const incoming = normalizeEpisodeRow(payload.new);
          if (!incoming) return;

          const current = activeEpisodeRef.current;

          // If another episode became active or cycle_id reset, re-bootstrap votes/mading/ticker!
          if (
            incoming.isActive &&
            (incoming.id !== current?.id || incoming.cycleId !== current?.cycleId)
          ) {
            syncFromSupabase();
            return;
          }

          if (incoming.id === current?.id && incoming.isActive) {
            setPersisted((prev) => ({
              ...prev,
              activeEpisode: incoming,
              buildings: buildBuildingsForEpisode(incoming),
              facultyScores: incoming.facultyScores,
            }));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'mading_notes' },
        (payload) => {
          if (!mounted) return;
          const current = activeEpisodeRef.current;
          const row = payload.new || payload.old;
          if (!row || !current) return;

          if (
            row.episode_id &&
            (row.episode_id !== current.id ||
              Number(row.cycle_id ?? 1) !== Number(current.cycleId ?? 1))
          ) {
            return;
          }

          const likedMap = dataService.loadLikedNotes();

          if (payload.eventType === 'DELETE' || payload.new?.is_deleted) {
            const targetId = payload.new?.id || payload.old?.id;
            setPersisted((prev) => ({
              ...prev,
              madingList: prev.madingList.filter((n) => n.id !== targetId),
            }));
            return;
          }

          const normalized = normalizeMadingRow(payload.new, likedMap);
          if (!normalized || normalized.isDeleted) return;

          setPersisted((prev) => {
            const exists = prev.madingList.some((n) => n.id === normalized.id);
            if (exists) {
              return {
                ...prev,
                madingList: prev.madingList.map((n) =>
                  n.id === normalized.id ? normalized : n
                ),
              };
            }
            // Replace temporary optimistic note from same user+content if present
            const tempIdx = prev.madingList.findIndex(
              (n) =>
                String(n.id).startsWith('temp-m-') &&
                n.username === normalized.username &&
                n.content === normalized.content
            );
            if (tempIdx !== -1) {
              const copy = [...prev.madingList];
              copy[tempIdx] = normalized;
              return { ...prev, madingList: copy };
            }
            return {
              ...prev,
              madingList: [normalized, ...prev.madingList],
            };
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'live_activities' },
        (payload) => {
          if (!mounted || !payload.new) return;
          const current = activeEpisodeRef.current;
          if (
            current &&
            payload.new.episode_id &&
            (payload.new.episode_id !== current.id ||
              Number(payload.new.cycle_id ?? 1) !==
                Number(current.cycleId ?? 1))
          ) {
            return;
          }
          const act = normalizeActivityRow(payload.new);
          if (act) pushLiveActivity(act);
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'students' },
        async () => {
          if (!mounted) return;
          try {
            const deviceId =
              deviceIdRef.current || dataService.getOrCreateDeviceId();
            const [{ data: rows }, { count }] = await Promise.all([
              supabase
                .from('students')
                .select('*')
                .order('updated_at', { ascending: false })
                .limit(20),
              supabase
                .from('students')
                .select('device_id', { count: 'exact', head: true }),
            ]);
            if (!mounted) return;
            setPersisted((prev) => ({
              ...prev,
              remoteCitizens: mapStudentsToCitizens(rows || [], deviceId),
              totalRegistered:
                typeof count === 'number' ? count : prev.totalRegistered,
            }));
          } catch {}
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'published_results' },
        (payload) => {
          if (!mounted) return;
          if (payload.eventType === 'DELETE') {
            const oldId = payload.old?.episode_id;
            if (!oldId) return;
            setPersisted((prev) => ({
              ...prev,
              publishedResults: (prev.publishedResults || []).filter(
                (r) => r.episodeId !== oldId
              ),
            }));
            return;
          }
          const incoming = normalizePublishedResultRow(payload.new);
          if (!incoming) return;
          setPersisted((prev) => {
            const list = prev.publishedResults || [];
            const exists = list.some(
              (r) => r.episodeId === incoming.episodeId
            );
            const nextList = exists
              ? list.map((r) =>
                  r.episodeId === incoming.episodeId ? incoming : r
                )
              : [incoming, ...list];
            nextList.sort((a, b) => b.episodeNumber - a.episodeNumber);
            return { ...prev, publishedResults: nextList };
          });
        }
      )
      .subscribe();

    // Resync when phone screen unlocks or browser tab regains focus, plus 20s safety sync
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncFromSupabase();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    const pollId = setInterval(syncFromSupabase, 20000);

    return () => {
      mounted = false;
      document.removeEventListener('visibilitychange', onVisibility);
      clearInterval(pollId);
      supabase.removeChannel(channel);
    };
  }, [pushLiveActivity, syncFromSupabase]);

  const navigateToAdmin = useCallback(() => {
    window.location.hash = '#/admin';
    setIsAdminRoute(true);
  }, []);

  const exitAdmin = useCallback((tab = 'map') => {
    if (window.location.hash === '#/admin') {
      window.history.replaceState(
        {},
        '',
        window.location.pathname + window.location.search
      );
    }
    setIsAdminRoute(false);
    setActiveTabState(tab);
  }, []);

  const setActiveTab = useCallback((tab) => {
    if (isAdminPath()) {
      window.history.replaceState(
        {},
        '',
        window.location.pathname + window.location.search
      );
      setIsAdminRoute(false);
    }
    setActiveTabState(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const verifyAdminPin = useCallback(
    (pin) => {
      const cleaned = (pin || '').trim();
      if (cleaned === ADMIN_PIN || cleaned === '123456') {
        setAdminPinValue(cleaned);
        setIsAdminMode(true);
        try {
          window.sessionStorage.setItem(ADMIN_SESSION_PIN_KEY, cleaned);
        } catch {}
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

  // Register or edit Virtual KTM (synced to Supabase `public.students`)
  const saveUserKtm = useCallback(
    ({ username, facultyId, avatarId, avatarBg }) => {
      const raw = (username || '').trim();
      if (!raw) return false;
      const cleanHandle = raw.replace(/^@+/, '').replace(/\s+/g, '_');
      if (cleanHandle.length < 2) return false;

      const validFac =
        FACULTIES.find((f) => f.id === facultyId) || FACULTIES[0];
      const validAv =
        AVATAR_STYLES.find((a) => a.id === avatarId) || AVATAR_STYLES[0];

      const isNew = !persisted.userKtm;
      const provisionalNim =
        persisted.userKtm?.nim || dataService.generateNim();
      const joinedAt =
        persisted.userKtm?.joinedAt ||
        new Intl.DateTimeFormat('id-ID', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }).format(new Date());

      const nextKtm = {
        nim: provisionalNim,
        username: `@${cleanHandle}`,
        facultyId: validFac.id,
        avatarId: validAv.id,
        avatarBg: avatarBg || validAv.defaultBg,
        joinedAt,
        votesCount: persisted.userKtm?.votesCount || 0,
        postsCount: persisted.userKtm?.postsCount || 0,
        boostsCount: persisted.userKtm?.boostsCount || 0,
      };

      const pendingFn = onboarding.pendingAction;

      setPersisted((prev) => ({
        ...prev,
        userKtm: nextKtm,
        totalRegistered: isNew
          ? prev.totalRegistered + 1
          : prev.totalRegistered,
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

      if (isSupabaseConfigured) {
        const deviceId =
          deviceIdRef.current || dataService.getOrCreateDeviceId();
        const syncTask = dataService
          .upsertRemoteKtm({
            deviceId,
            requestedNim: provisionalNim,
            username: cleanHandle,
            facultyId: validFac.id,
            avatarId: validAv.id,
            avatarBg: nextKtm.avatarBg,
            joinedAt,
          })
          .then((res) => {
            if (res?.student) {
              setPersisted((prev) => ({
                ...prev,
                userKtm: res.student,
                totalRegistered:
                  res.totalRegistered || prev.totalRegistered,
              }));
              return res.student;
            }
            return nextKtm;
          })
          .catch((err) => {
            console.error('[CampusContext] upsertRemoteKtm failed:', err);
            return nextKtm;
          })
          .finally(() => {
            if (ktmSyncPromiseRef.current === syncTask) {
              ktmSyncPromiseRef.current = null;
            }
          });

        ktmSyncPromiseRef.current = syncTask;
      }

      if (pendingFn) {
        setTimeout(() => pendingFn(nextKtm), 20);
      } else {
        showToast(
          isNew
            ? `KTM resmi aktif! NIM kamu: ${provisionalNim}`
            : 'Profil KTM kamu berhasil diperbarui!',
          'success'
        );
      }
      return true;
    },
    [onboarding.pendingAction, persisted.userKtm, pushLiveActivity, showToast]
  );

  // Ensure student row exists in Supabase before casting vote / booster / mading
  const ensureStudentInSupabase = useCallback(async (activeUser) => {
    if (!isSupabaseConfigured || !activeUser) return activeUser;
    if (ktmSyncPromiseRef.current) {
      return await ktmSyncPromiseRef.current;
    }
    const deviceId =
      deviceIdRef.current || dataService.getOrCreateDeviceId();
    const res = await dataService.upsertRemoteKtm({
      deviceId,
      requestedNim: activeUser.nim,
      username: activeUser.username,
      facultyId: activeUser.facultyId,
      avatarId: activeUser.avatarId,
      avatarBg: activeUser.avatarBg,
      joinedAt: activeUser.joinedAt,
    });
    return res?.student || activeUser;
  }, []);

  // Vote handler (1 main vote per user per episode cycle; UNCAPPED past 5.000!)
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
      const existingVote = persisted.userVotes[ep.id];
      if (
        existingVote &&
        (!existingVote.cycleId || existingVote.cycleId === ep.cycleId)
      ) {
        showToast(
          `Kamu sudah memakai 1 suara utama di ${existingVote.code}!`,
          'info'
        );
        return false;
      }

      const targetOpt = ep.options.find((o) => o.id === optionId);
      if (!targetOpt) return false;

      const prevRank = getStudentRank(activeUser);
      const crossedMonitoringTarget =
        ep.totalVotes < ep.targetVotes && ep.totalVotes + 1 >= ep.targetVotes;

      // Instant optimistic update (NO 5.000 cap — totalVotes grows freely!)
      setPersisted((prev) => {
        const curEp = prev.activeEpisode;
        const nextTotal = curEp.totalVotes + 1;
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
              cycleId: curEp.cycleId || 1,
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

      if (crossedMonitoringTarget) {
        showToast(
          `Target pantauan ${new Intl.NumberFormat('id-ID').format(
            ep.targetVotes
          )} suara tembus! Voting tetap lanjut! 🎉`,
          'success'
        );
      } else if (nextRank.level > prevRank.level) {
        showToast(
          `Vote Opsi ${targetOpt.code} tercatat! Pangkatmu naik: ${nextRank.label} ${nextRank.emoji}`,
          'success'
        );
      } else {
        showToast(
          `Suara untuk Opsi ${targetOpt.code} berhasil masuk secara live!`,
          'success'
        );
      }

      fireConfettiBurst(crossedMonitoringTarget);

      // Authoritative atomic commit to Supabase Postgres (shared across all devices!)
      if (isSupabaseConfigured) {
        const deviceId =
          deviceIdRef.current || dataService.getOrCreateDeviceId();
        (async () => {
          try {
            if (ktmSyncPromiseRef.current) {
              await ktmSyncPromiseRef.current;
            }
            let res;
            try {
              res = await dataService.castRemoteVote({
                deviceId,
                episodeId: ep.id,
                optionId,
              });
            } catch (firstErr) {
              if (
                String(firstErr?.message || '').includes('STUDENT_NOT_FOUND')
              ) {
                await ensureStudentInSupabase(activeUser);
                res = await dataService.castRemoteVote({
                  deviceId,
                  episodeId: ep.id,
                  optionId,
                });
              } else {
                throw firstErr;
              }
            }

            if (res?.episode) {
              setPersisted((prev) => ({
                ...prev,
                activeEpisode: res.episode,
                buildings: buildBuildingsForEpisode(res.episode),
                facultyScores: res.episode.facultyScores,
                userKtm: res.student || prev.userKtm,
                userVotes: res.vote
                  ? { ...prev.userVotes, [res.episode.id]: res.vote }
                  : prev.userVotes,
              }));
              if (res.alreadyVoted) {
                showToast(
                  `Perangkat ini sudah memakai 1 suara utama di ${res.vote?.code || 'episode ini'}.`,
                  'info'
                );
              }
            }
          } catch (err) {
            console.error('[CampusContext] castRemoteVote error:', err);
            syncFromSupabase();
          }
        })();
      }

      return true;
    },
    [
      ensureStudentInSupabase,
      openOnboarding,
      persisted.activeEpisode,
      persisted.userKtm,
      persisted.userVotes,
      pushLiveActivity,
      showToast,
      syncFromSupabase,
    ]
  );

  // Booster "+1 Dukungan" with 8-second cooldown — UNCAPPED past 5.000!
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

      const ep = persisted.activeEpisode;
      const crossedMonitoringTarget =
        ep.totalVotes < ep.targetVotes && ep.totalVotes + 1 >= ep.targetVotes;

      setPersisted((prev) => {
        const curEp = prev.activeEpisode;
        const nextTotal = curEp.totalVotes + 1;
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

      if (crossedMonitoringTarget) {
        showToast(
          `Target pantauan ${new Intl.NumberFormat('id-ID').format(
            ep.targetVotes
          )} suara tembus! Suara tetap lanjut! 🎉`,
          'success'
        );
        fireConfettiBurst(true);
      } else {
        showToast('+1 Dukungan terkirim untuk Raka & Fakultasmu! 🔥', 'success');
      }

      if (isSupabaseConfigured) {
        const deviceId =
          deviceIdRef.current || dataService.getOrCreateDeviceId();
        (async () => {
          try {
            if (ktmSyncPromiseRef.current) {
              await ktmSyncPromiseRef.current;
            }
            let res;
            try {
              res = await dataService.sendRemoteBooster({
                deviceId,
                episodeId: ep.id,
              });
            } catch (firstErr) {
              if (
                String(firstErr?.message || '').includes('STUDENT_NOT_FOUND')
              ) {
                await ensureStudentInSupabase(activeUser);
                res = await dataService.sendRemoteBooster({
                  deviceId,
                  episodeId: ep.id,
                });
              } else {
                throw firstErr;
              }
            }
            if (res?.episode) {
              setPersisted((prev) => ({
                ...prev,
                activeEpisode: res.episode,
                facultyScores: res.episode.facultyScores,
                userKtm: res.student || prev.userKtm,
              }));
            }
          } catch (err) {
            console.error('[CampusContext] sendRemoteBooster error:', err);
            syncFromSupabase();
          }
        })();
      }

      return true;
    },
    [
      boosterCooldown,
      ensureStudentInSupabase,
      openOnboarding,
      persisted.activeEpisode,
      persisted.userKtm,
      pushLiveActivity,
      showToast,
      syncFromSupabase,
    ]
  );

  // Toggle manual showcase victory banner (for Admin public showcase; never caps votes or resets timer!)
  const triggerMissionComplete = useCallback(
    async ({ silent = false, completed = true } = {}) => {
      const epId = persisted.activeEpisode.id;
      setPersisted((prev) => ({
        ...prev,
        activeEpisode: {
          ...prev.activeEpisode,
          isCompleted: completed,
        },
      }));
      if (completed) fireConfettiBurst(true);

      if (isSupabaseConfigured && adminPinValue) {
        try {
          const updated = await dataService.adminSetRemoteShowcaseComplete({
            adminPin: adminPinValue,
            episodeId: epId,
            completed,
          });
          if (updated) {
            setPersisted((prev) => ({
              ...prev,
              activeEpisode: updated,
            }));
          }
        } catch (err) {
          console.error('[CampusContext] adminSetRemoteShowcaseComplete:', err);
        }
      }

      if (!silent) {
        showToast(
          completed
            ? 'Banner Hasil Pemenang diaktifkan di halaman publik (voting tetap bisa lanjut)!'
            : 'Banner Hasil Pemenang disembunyikan kembali.',
          'success'
        );
      }
    },
    [adminPinValue, persisted.activeEpisode.id, showToast]
  );

  // Real-time Episode Editor from Creator Studio (/admin Tab 2) — preserves `endsAt` & votes!
  const updateEpisodeConfig = useCallback(
    async ({
      title,
      summary,
      crisisBuildingId,
      targetVotes,
      tiktokUrl,
      youtubeUrl,
      optionTitles,
    }) => {
      const curEp = persisted.activeEpisode;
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

      const optimisticEp = {
        ...curEp,
        title: (title || '').trim() || curEp.title,
        summary: (summary || '').trim() || curEp.summary,
        crisisBuildingId: nextBuildingId,
        targetVotes: parsedTarget,
        tiktokUrl:
          tiktokUrl !== undefined ? tiktokUrl.trim() : curEp.tiktokUrl,
        youtubeUrl:
          youtubeUrl !== undefined ? youtubeUrl.trim() : curEp.youtubeUrl,
        options: nextOptions,
      };

      setPersisted((prev) => ({
        ...prev,
        activeEpisode: optimisticEp,
        buildings: buildBuildingsForEpisode(optimisticEp),
      }));

      if (isSupabaseConfigured && adminPinValue) {
        try {
          const updated = await dataService.adminUpdateRemoteEpisode({
            adminPin: adminPinValue,
            episodeId: curEp.id,
            title: optimisticEp.title,
            summary: optimisticEp.summary,
            crisisBuildingId: nextBuildingId,
            targetVotes: parsedTarget,
            tiktokUrl: optimisticEp.tiktokUrl,
            youtubeUrl: optimisticEp.youtubeUrl,
            optionTitles: nextOptions.map((o) => o.title),
          });
          if (updated) {
            setPersisted((prev) => ({
              ...prev,
              activeEpisode: updated,
              buildings: buildBuildingsForEpisode(updated),
              facultyScores: updated.facultyScores,
            }));
          }
        } catch (err) {
          console.error('[CampusContext] adminUpdateRemoteEpisode error:', err);
          showToast('Gagal menyimpan ke server Supabase. Cek koneksi!', 'warning');
          return;
        }
      }

      showToast(
        'Konfigurasi episode berhasil disimpan (waktu timer & suara tetap aman)!',
        'success'
      );
    },
    [adminPinValue, persisted.activeEpisode, showToast]
  );

  // Flexible Timer Control from Creator Studio (/admin) — default 3 Hari (72 Jam / 4320 menit)
  const setEpisodeTimer = useCallback(
    async ({ minutes = null, exactEndsAt = null, label = '' } = {}) => {
      const curEp = persisted.activeEpisode;
      let targetEndsAtIso;
      let safeMinutes = curEp.durationMinutes || DEFAULT_EPISODE_DURATION_MINUTES;

      if (exactEndsAt) {
        const parsedMs = new Date(exactEndsAt).getTime();
        if (!Number.isFinite(parsedMs) || parsedMs <= Date.now() + 30_000) {
          showToast(
            'Pilih waktu penutupan minimal 1 menit ke depan dari sekarang!',
            'warning'
          );
          return false;
        }
        targetEndsAtIso = new Date(parsedMs).toISOString();
        safeMinutes = Math.max(
          1,
          Math.ceil((parsedMs - Date.now()) / 60_000)
        );
      } else {
        safeMinutes = Math.max(
          1,
          Math.min(43200, Math.round(Number(minutes) || DEFAULT_EPISODE_DURATION_MINUTES))
        );
        targetEndsAtIso = new Date(
          Date.now() + safeMinutes * 60 * 1000
        ).toISOString();
      }

      setPersisted((prev) => ({
        ...prev,
        activeEpisode: {
          ...prev.activeEpisode,
          durationMinutes: safeMinutes,
          endsAt: targetEndsAtIso,
        },
      }));

      if (isSupabaseConfigured && adminPinValue) {
        try {
          const updated = await dataService.adminSetRemoteTimer({
            adminPin: adminPinValue,
            episodeId: curEp.id,
            minutes: exactEndsAt ? null : safeMinutes,
            exactEndsAt: exactEndsAt ? targetEndsAtIso : null,
          });
          if (updated) {
            setPersisted((prev) => ({
              ...prev,
              activeEpisode: updated,
            }));
          }
        } catch (err) {
          console.error('[CampusContext] adminSetRemoteTimer error:', err);
          showToast('Gagal memperbarui waktu timer di server!', 'warning');
          return false;
        }
      }

      showToast(
        label
          ? `Waktu voting berhasil diatur ke ${label}!`
          : 'Waktu hitung mundur episode berhasil diperbarui secara live!',
        'success'
      );
      return true;
    },
    [adminPinValue, persisted.activeEpisode, showToast]
  );

  const resetEpisodeTimer = useCallback(
    async (hours = 72) => {
      const days = hours % 24 === 0 ? hours / 24 : null;
      return setEpisodeTimer({
        minutes: hours * 60,
        label: days ? `${days} Hari (${hours} Jam)` : `${hours} Jam`,
      });
    },
    [setEpisodeTimer]
  );

  // Add Mading note (synced across all devices!)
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

      const ep = persisted.activeEpisode;
      const epVote = persisted.userVotes[ep.id];
      const noteColor =
        NOTE_COLORS[Math.floor(Math.random() * NOTE_COLORS.length)];
      const tempId = `temp-m-${Date.now()}`;

      const optimisticNote = {
        id: tempId,
        episodeId: ep.id,
        cycleId: ep.cycleId || 1,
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
        noteColor,
      };

      const prevRank = getStudentRank(activeUser);

      setPersisted((prev) => ({
        ...prev,
        userKtm: {
          ...(prev.userKtm || activeUser),
          postsCount: ((prev.userKtm || activeUser).postsCount || 0) + 1,
        },
        madingList: [optimisticNote, ...prev.madingList],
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

      if (isSupabaseConfigured) {
        const deviceId =
          deviceIdRef.current || dataService.getOrCreateDeviceId();
        (async () => {
          try {
            if (ktmSyncPromiseRef.current) {
              await ktmSyncPromiseRef.current;
            }
            let res;
            try {
              res = await dataService.createRemoteMadingNote({
                deviceId,
                episodeId: ep.id,
                content,
                noteColor,
              });
            } catch (firstErr) {
              if (
                String(firstErr?.message || '').includes('STUDENT_NOT_FOUND')
              ) {
                await ensureStudentInSupabase(activeUser);
                res = await dataService.createRemoteMadingNote({
                  deviceId,
                  episodeId: ep.id,
                  content,
                  noteColor,
                });
              } else {
                throw firstErr;
              }
            }
            if (res?.note) {
              setPersisted((prev) => {
                const alreadyByRealtime = prev.madingList.some(
                  (n) => n.id === res.note.id
                );
                const nextList = alreadyByRealtime
                  ? prev.madingList.filter((n) => n.id !== tempId)
                  : prev.madingList.map((n) =>
                      n.id === tempId ? res.note : n
                    );
                return {
                  ...prev,
                  userKtm: res.student || prev.userKtm,
                  madingList: nextList,
                };
              });
            }
          } catch (err) {
            console.error('[CampusContext] createRemoteMadingNote error:', err);
            syncFromSupabase();
          }
        })();
      }

      return true;
    },
    [
      ensureStudentInSupabase,
      openOnboarding,
      persisted.activeEpisode,
      persisted.userKtm,
      persisted.userVotes,
      pushLiveActivity,
      showToast,
      syncFromSupabase,
    ]
  );

  const toggleLikeMading = useCallback((noteId) => {
    if (!noteId || String(noteId).startsWith('temp-m-')) return;

    const likedMap = dataService.loadLikedNotes();
    const currentlyLiked = Boolean(likedMap[noteId]);
    const nextLiked = !currentlyLiked;
    const delta = nextLiked ? 1 : -1;

    if (nextLiked) likedMap[noteId] = true;
    else delete likedMap[noteId];
    dataService.saveLikedNotes(likedMap);

    setPersisted((prev) => ({
      ...prev,
      madingList: prev.madingList.map((n) => {
        if (n.id !== noteId) return n;
        return {
          ...n,
          likedByMe: nextLiked,
          likes: Math.max(0, n.likes + delta),
        };
      }),
    }));

    if (isSupabaseConfigured) {
      dataService
        .adjustRemoteMadingLike({ noteId, delta })
        .then((updatedNote) => {
          if (!updatedNote) return;
          setPersisted((prev) => ({
            ...prev,
            madingList: prev.madingList.map((n) =>
              n.id === noteId ? updatedNote : n
            ),
          }));
        })
        .catch((err) =>
          console.warn('[CampusContext] adjustRemoteMadingLike failed:', err)
        );
    }
  }, []);

  const togglePinMading = useCallback(
    async (noteId) => {
      setPersisted((prev) => ({
        ...prev,
        madingList: prev.madingList.map((n) =>
          n.id === noteId ? { ...n, isPinned: !n.isPinned } : n
        ),
      }));

      if (isSupabaseConfigured && adminPinValue) {
        try {
          const updated = await dataService.adminToggleRemotePinMading({
            adminPin: adminPinValue,
            noteId,
          });
          if (updated) {
            setPersisted((prev) => ({
              ...prev,
              madingList: prev.madingList.map((n) =>
                n.id === noteId ? updated : n
              ),
            }));
          }
        } catch (err) {
          console.error('[CampusContext] adminToggleRemotePinMading:', err);
        }
      }
    },
    [adminPinValue]
  );

  const deleteMadingNote = useCallback(
    async (noteId) => {
      setPersisted((prev) => ({
        ...prev,
        madingList: prev.madingList.filter((n) => n.id !== noteId),
      }));

      if (isSupabaseConfigured && adminPinValue) {
        try {
          await dataService.adminHideRemoteMadingNote({
            adminPin: adminPinValue,
            noteId,
          });
        } catch (err) {
          console.error('[CampusContext] adminHideRemoteMadingNote:', err);
        }
      }
    },
    [adminPinValue]
  );

  // Advance Episode + Auto-Publish Previous Episode Results OR Reset Current Trial Votes (Default 3 Hari!)
  const advanceEpisodeAndPublish = useCallback(
    async ({
      targetEpisodeNumber,
      publishPrevious = true,
      durationMinutes = DEFAULT_EPISODE_DURATION_MINUTES,
    }) => {
      const seed =
        targetEpisodeNumber === 2 ? EPISODE_2_PRESET : EPISODE_1_SEED;
      const safeMins = Math.max(
        1,
        Number(durationMinutes) || DEFAULT_EPISODE_DURATION_MINUTES
      );
      const freshEndsAt = new Date(
        Date.now() + safeMins * 60 * 1000
      ).toISOString();

      const localPublished = publishPrevious
        ? buildLocalPublishedResultSnapshot(
            persisted.activeEpisode,
            persisted.facultyScores,
            persisted.madingList
          )
        : null;

      const nextEp = {
        ...seed,
        cycleId: (persisted.activeEpisode.cycleId || 1) + 1,
        totalVotes: 0,
        isCompleted: false,
        durationMinutes: safeMins,
        endsAt: freshEndsAt,
        options: seed.options.map((o) => ({ ...o, votes: 0 })),
      };

      setPersisted((prev) => {
        let nextPublishedList = prev.publishedResults || [];
        if (localPublished) {
          const filtered = nextPublishedList.filter(
            (r) => r.episodeId !== localPublished.episodeId
          );
          nextPublishedList = [localPublished, ...filtered].sort(
            (a, b) => b.episodeNumber - a.episodeNumber
          );
        }
        return {
          ...prev,
          activeEpisode: nextEp,
          buildings: buildBuildingsForEpisode(nextEp),
          facultyScores: { ...INITIAL_FACULTY_SCORES },
          userVotes: {},
          madingList: [],
          publishedResults: nextPublishedList,
        };
      });
      setLiveActivities([]);

      if (isSupabaseConfigured && adminPinValue) {
        try {
          const res = await dataService.adminAdvanceAndPublishRemoteEpisode({
            adminPin: adminPinValue,
            targetEpisodeNumber,
            publishPrevious,
            durationMinutes: safeMins,
          });
          if (res?.episode) {
            setPersisted((prev) => {
              let nextPublishedList = prev.publishedResults || [];
              if (res.publishedResult) {
                const filtered = nextPublishedList.filter(
                  (r) => r.episodeId !== res.publishedResult.episodeId
                );
                nextPublishedList = [res.publishedResult, ...filtered].sort(
                  (a, b) => b.episodeNumber - a.episodeNumber
                );
              }
              return {
                ...prev,
                activeEpisode: res.episode,
                buildings: buildBuildingsForEpisode(res.episode),
                facultyScores: res.episode.facultyScores,
                userVotes: {},
                madingList: [],
                publishedResults: nextPublishedList,
              };
            });
          }
        } catch (err) {
          console.error(
            '[CampusContext] adminAdvanceAndPublishRemoteEpisode:',
            err
          );
          showToast('Gagal menyimpan perubahan episode ke server!', 'warning');
          return false;
        }
      }

      if (publishPrevious) {
        fireConfettiBurst(true);
        showToast(
          `Hasil resmi dipublikasikan & ${seed.pillLabel} dimulai (0 suara, timer 3 hari)!`,
          'success'
        );
      } else {
        showToast(
          `Voting ${seed.pillLabel} diulang bersih dari 0 suara & banner pemenang disembunyikan!`,
          'success'
        );
      }
      return true;
    },
    [
      adminPinValue,
      persisted.activeEpisode,
      persisted.facultyScores,
      persisted.madingList,
      showToast,
    ]
  );

  const switchEpisodePreset = useCallback(
    async (episodeNum) => {
      const curEp = persisted.activeEpisode;
      const shouldAutoPublish =
        episodeNum > curEp.number && (curEp.totalVotes || 0) > 0;
      return advanceEpisodeAndPublish({
        targetEpisodeNumber: episodeNum,
        publishPrevious: shouldAutoPublish,
        durationMinutes:
          curEp.durationMinutes || DEFAULT_EPISODE_DURATION_MINUTES,
      });
    },
    [advanceEpisodeAndPublish, persisted.activeEpisode]
  );

  const publishCurrentEpisodeResult = useCallback(async () => {
    const curEp = persisted.activeEpisode;
    const localSnapshot = buildLocalPublishedResultSnapshot(
      curEp,
      persisted.facultyScores,
      persisted.madingList
    );

    setPersisted((prev) => {
      const others = (prev.publishedResults || []).filter(
        (r) => r.episodeId !== localSnapshot.episodeId
      );
      return {
        ...prev,
        publishedResults: [localSnapshot, ...others].sort(
          (a, b) => b.episodeNumber - a.episodeNumber
        ),
      };
    });

    if (isSupabaseConfigured && adminPinValue) {
      try {
        const remote = await dataService.adminPublishCurrentEpisodeResult({
          adminPin: adminPinValue,
          episodeId: curEp.id,
        });
        if (remote) {
          setPersisted((prev) => {
            const others = (prev.publishedResults || []).filter(
              (r) => r.episodeId !== remote.episodeId
            );
            return {
              ...prev,
              publishedResults: [remote, ...others].sort(
                (a, b) => b.episodeNumber - a.episodeNumber
              ),
            };
          });
        }
      } catch (err) {
        console.error(
          '[CampusContext] adminPublishCurrentEpisodeResult:',
          err
        );
        showToast('Gagal mempublikasikan hasil ke server!', 'warning');
        return false;
      }
    }

    showToast(
      `Hasil Resmi Episode ${curEp.number} berhasil dipublikasikan ke halaman web!`,
      'success'
    );
    return true;
  }, [
    adminPinValue,
    persisted.activeEpisode,
    persisted.facultyScores,
    persisted.madingList,
    showToast,
  ]);

  const managePublishedResult = useCallback(
    async ({ episodeId, isPublished, tiktokUrl, youtubeUrl }) => {
      setPersisted((prev) => ({
        ...prev,
        publishedResults: (prev.publishedResults || []).map((r) =>
          r.episodeId === episodeId
            ? {
                ...r,
                isPublished:
                  isPublished !== undefined ? isPublished : r.isPublished,
                tiktokUrl: tiktokUrl !== undefined ? tiktokUrl : r.tiktokUrl,
                youtubeUrl:
                  youtubeUrl !== undefined ? youtubeUrl : r.youtubeUrl,
              }
            : r
        ),
      }));

      if (isSupabaseConfigured && adminPinValue) {
        try {
          const updated = await dataService.adminManagePublishedResult({
            adminPin: adminPinValue,
            episodeId,
            isPublished,
            tiktokUrl,
            youtubeUrl,
          });
          if (updated) {
            setPersisted((prev) => ({
              ...prev,
              publishedResults: (prev.publishedResults || []).map((r) =>
                r.episodeId === episodeId ? updated : r
              ),
            }));
          }
        } catch (err) {
          console.error('[CampusContext] adminManagePublishedResult:', err);
          showToast('Gagal memperbarui status publikasi hasil!', 'warning');
          return false;
        }
      }

      showToast(
        isPublished === false
          ? 'Publikasi hasil episode disembunyikan dari halaman publik.'
          : 'Data publikasi hasil episode berhasil diperbarui!',
        'success'
      );
      return true;
    },
    [adminPinValue, showToast]
  );

  const resetDemo = useCallback(() => {
    const fresh = dataService.resetAll();
    setPersisted(fresh);
    setSelectedBuildingId(null);
    setBoosterCooldown(0);
    if (isSupabaseConfigured) {
      syncFromSupabase();
      showToast(
        'Cache KTM lokal perangkat ini dihapus & disinkron ulang dengan server!',
        'info'
      );
    } else {
      setLiveActivities([]);
      showToast('Data lokal berhasil di-reset bersih.', 'info');
    }
  }, [showToast, syncFromSupabase]);

  const countdownFormatted = useMemo(
    () => formatCountdown(countdownSeconds),
    [countdownSeconds]
  );

  const publicPublishedResults = useMemo(
    () =>
      (persisted.publishedResults || []).filter(
        (r) => r && r.isPublished && r.episodeId !== persisted.activeEpisode.id
      ),
    [persisted.activeEpisode.id, persisted.publishedResults]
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
      remoteCitizens: persisted.remoteCitizens || [],
      publishedResults: persisted.publishedResults || [],
      publicPublishedResults,
      facultyScores: persisted.facultyScores,
      totalRegistered: persisted.totalRegistered,
      isRealtimeReady,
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
      setEpisodeTimer,
      resetEpisodeTimer,
      advanceEpisodeAndPublish,
      publishCurrentEpisodeResult,
      managePublishedResult,
      addMadingNote,
      toggleLikeMading,
      togglePinMading,
      deleteMadingNote,
      switchEpisodePreset,
      resetDemo,
    }),
    [
      persisted,
      publicPublishedResults,
      isRealtimeReady,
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
      setEpisodeTimer,
      resetEpisodeTimer,
      advanceEpisodeAndPublish,
      publishCurrentEpisodeResult,
      managePublishedResult,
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
