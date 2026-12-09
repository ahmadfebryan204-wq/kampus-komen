import {
  INITIAL_BUILDINGS,
  INITIAL_EPISODES,
  INITIAL_MADING_POSTS,
  INITIAL_FACULTY_SCORES,
  CAMPUS_FACULTIES,
  STUDENT_AVATARS,
} from '../data/mockData';
import { storageAdapter } from './storageAdapter';
import { SUPABASE_CONFIG, isSupabaseConfigured } from './supabaseClient';

function normalizeMigratedProfile(profile) {
  if (!profile) return null;

  const validFaculty =
    CAMPUS_FACULTIES.find((f) => f.id === profile.majorId) || CAMPUS_FACULTIES[0];
  const validAvatar =
    STUDENT_AVATARS.find((a) => a.id === profile.avatarId) || STUDENT_AVATARS[0];

  const validNim = /^2026-KK-\d{4}$/.test(profile.nim || '')
    ? profile.nim
    : `2026-KK-${Math.floor(1000 + Math.random() * 9000)}`;

  return {
    ...profile,
    nim: validNim,
    majorId: validFaculty.id,
    avatarId: validAvatar.id,
    avatarBg: profile.avatarBg || validAvatar.defaultBg || '#FEF08A',
    boostsCount: profile.boostsCount || 0,
  };
}

export const campusService = {
  getProviderInfo() {
    return {
      mode: SUPABASE_CONFIG.provider,
      realtimeReady: isSupabaseConfigured,
    };
  },

  getInitialState() {
    const saved = storageAdapter.load();
    const persistedCitizen = normalizeMigratedProfile(storageAdapter.loadCitizen());

    if (saved && saved.version === 6) {
      return {
        ...saved,
        facultyScores: saved.facultyScores || INITIAL_FACULTY_SCORES,
        studentProfile:
          normalizeMigratedProfile(saved.studentProfile) || persistedCitizen,
      };
    }

    const freshState = {
      version: 6,
      activeEpisodeId: 'ep-1',
      buildings: INITIAL_BUILDINGS,
      episodes: INITIAL_EPISODES,
      madingPosts: INITIAL_MADING_POSTS,
      facultyScores: INITIAL_FACULTY_SCORES,
      userVotes: {},
      lastBoostAt: 0,
      studentProfile: persistedCitizen,
      totalRegisteredStudents: 4892,
    };

    storageAdapter.save(freshState);
    return freshState;
  },

  persistState(stateSnapshot) {
    storageAdapter.save({
      version: 6,
      activeEpisodeId: stateSnapshot.activeEpisodeId,
      buildings: stateSnapshot.buildings,
      episodes: stateSnapshot.episodes,
      madingPosts: stateSnapshot.madingPosts,
      facultyScores: stateSnapshot.facultyScores,
      userVotes: stateSnapshot.userVotes,
      lastBoostAt: stateSnapshot.lastBoostAt || 0,
      studentProfile: stateSnapshot.studentProfile,
      totalRegisteredStudents: stateSnapshot.totalRegisteredStudents,
    });
  },

  generateNim() {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    return `2026-KK-${randomNum}`;
  },

  resetAllData() {
    storageAdapter.clear();
    return this.getInitialState();
  },
};
