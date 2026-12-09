/**
 * Stage 2 Backend Blueprint — Supabase / Firebase Ready Configuration
 *
 * Saat siap menghubungkan Kampus Komen ke database real-time (Supabase):
 * 1. Install client: `npm install @supabase/supabase-js`
 * 2. Salin `.env.example` menjadi `.env` dan isi VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY.
 * 3. Buat tabel di Supabase:
 *    - `campus_buildings` (id, name, status, crowd_count, active_incident, updated_at)
 *    - `episodes` (id, number, badge, title, status, voting_locked, options_json)
 *    - `episode_votes` (id, episode_id, option_id, student_nim, created_at)
 *    - `mading_posts` (id, author, nim, major, category, content, likes, created_at)
 *    - `students` (nim, username, display_name, major_id, avatar_id, created_at)
 * 4. Aktifkan Supabase Realtime pada tabel `campus_buildings`, `episode_votes`, dan `mading_posts`,
 *    lalu arahkan method di `src/services/campusService.js` ke client ini.
 */

export const supabaseEnv = {
  provider: import.meta.env.VITE_DATA_PROVIDER || 'mock',
  url: import.meta.env.VITE_SUPABASE_URL || '',
  anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  isConfigured: Boolean(
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  ),
};
