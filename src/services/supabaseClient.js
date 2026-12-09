/**
 * Supabase Client & Real-Time Helper Layer — Kampus Komen (Tahap 6)
 *
 * Cara mengaktifkan mode Supabase Real-Time di produksi:
 * 1. Jalankan: `npm install @supabase/supabase-js`
 * 2. Salin `.env.example` menjadi `.env` lalu isi:
 *      VITE_DATA_PROVIDER=supabase
 *      VITE_SUPABASE_URL=https://xxxx.supabase.co
 *      VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
 * 3. Jalankan SQL Schema di file `SUPABASE_SETUP.md` pada SQL Editor Supabase.
 * 4. Uncomment baris `createClient` di bawah jika `@supabase/supabase-js` sudah terpasang,
 *    atau gunakan helper REST bawaan `supabaseRest` yang langsung aktif begitu ENV terisi.
 */

// import { createClient } from '@supabase/supabase-js';

export const SUPABASE_CONFIG = {
  provider: import.meta.env.VITE_DATA_PROVIDER || 'mock',
  url: (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, ''),
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
};

export const isSupabaseConfigured = Boolean(
  SUPABASE_CONFIG.provider === 'supabase' &&
    SUPABASE_CONFIG.url &&
    SUPABASE_CONFIG.anonKey &&
    !SUPABASE_CONFIG.url.includes('your-project-id')
);

// Uncomment setelah `npm install @supabase/supabase-js`:
// export const supabase = isSupabaseConfigured
//   ? createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey)
//   : null;
export const supabase = null;

/**
 * Lightweight Supabase PostgREST helper (langsung berfungsi dengan URL + Anon Key)
 */
async function sbFetch(path, options = {}) {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase belum dikonfigurasi di file .env');
  }
  const res = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_CONFIG.anonKey,
      Authorization: `Bearer ${SUPABASE_CONFIG.anonKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Supabase error (${res.status}): ${errText}`);
  }
  return res.json();
}

export const supabaseApi = {
  // 1. Users (KTM Warga Kampus)
  async upsertUser(profile) {
    return sbFetch('users', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
      body: JSON.stringify({
        nim: profile.nim,
        username: profile.username,
        display_name: profile.displayName,
        faculty_id: profile.majorId,
        avatar_id: profile.avatarId,
        avatar_bg: profile.avatarBg,
      }),
    });
  },

  // 2. Episodes (Pengaturan Episode & Progress Global)
  async fetchActiveEpisode() {
    const rows = await sbFetch('episodes?is_active=eq.true&limit=1');
    return rows[0] || null;
  },

  async updateEpisode(episodeId, payload) {
    return sbFetch(`episodes?id=eq.${encodeURIComponent(episodeId)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  // 3. Votes (Suara Utama & Bantuan Dorongan Warga)
  async submitVote({ episodeId, userNim, facultyId, optionCode, points = 25 }) {
    return sbFetch('votes', {
      method: 'POST',
      body: JSON.stringify({
        episode_id: episodeId,
        user_nim: userNim,
        faculty_id: facultyId,
        option_code: optionCode,
        points,
      }),
    });
  },

  // 4. Mading Notes (Sticky Notes & Moderasi Pin/Hapus)
  async fetchMadingNotes(episodeId) {
    const filter = episodeId ? `episode_id=eq.${encodeURIComponent(episodeId)}&` : '';
    return sbFetch(
      `mading_notes?${filter}order=is_pinned.desc,created_at.desc&limit=60`
    );
  },

  async insertMadingNote({ episodeId, userNim, username, facultyId, content, stickyColor }) {
    return sbFetch('mading_notes', {
      method: 'POST',
      body: JSON.stringify({
        episode_id: episodeId,
        user_nim: userNim,
        username,
        faculty_id: facultyId,
        content: content.slice(0, 140),
        sticky_color: stickyColor,
      }),
    });
  },

  async setMadingPinned(noteId, isPinned) {
    return sbFetch(`mading_notes?id=eq.${encodeURIComponent(noteId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ is_pinned: isPinned }),
    });
  },

  async deleteMadingNote(noteId) {
    return sbFetch(`mading_notes?id=eq.${encodeURIComponent(noteId)}`, {
      method: 'DELETE',
    });
  },
};
