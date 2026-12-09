const STORAGE_KEY = 'kampus_komen_state_v6';
const CITIZEN_KEY = 'kampus_komen_citizen_v1';
const LEGACY_KEYS = [
  'kampus_komen_state_v5',
  'kampus_komen_state_v4',
  'kampus_komen_state_v3',
  'kampus_komen_state_v2',
  'kampus_komen_state_v1',
];

export const storageAdapter = {
  loadCitizen() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return null;
      const raw = window.localStorage.getItem(CITIZEN_KEY);
      if (raw) return JSON.parse(raw);

      for (const key of LEGACY_KEYS) {
        const legRaw = window.localStorage.getItem(key);
        if (legRaw) {
          const parsed = JSON.parse(legRaw);
          if (parsed?.studentProfile) return parsed.studentProfile;
        }
      }
      return null;
    } catch (error) {
      console.warn('[storageAdapter] Failed to load citizen:', error);
      return null;
    }
  },

  saveCitizen(profile) {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false;
      if (!profile) {
        window.localStorage.removeItem(CITIZEN_KEY);
      } else {
        window.localStorage.setItem(CITIZEN_KEY, JSON.stringify(profile));
      }
      return true;
    } catch (error) {
      console.warn('[storageAdapter] Failed to save citizen:', error);
      return false;
    }
  },

  load() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return null;
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
      return null;
    } catch (error) {
      console.warn('[storageAdapter] Failed to read localStorage:', error);
      return null;
    }
  },

  save(snapshot) {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return false;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      if (snapshot.studentProfile !== undefined) {
        this.saveCitizen(snapshot.studentProfile);
      }
      return true;
    } catch (error) {
      console.warn('[storageAdapter] Failed to save localStorage:', error);
      return false;
    }
  },

  clear() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) return;
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(CITIZEN_KEY);
      for (const k of LEGACY_KEYS) {
        window.localStorage.removeItem(k);
      }
    } catch (error) {
      console.warn('[storageAdapter] Failed to clear localStorage:', error);
    }
  },
};
