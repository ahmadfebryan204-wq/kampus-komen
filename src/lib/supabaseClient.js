/**
 * src/lib/supabaseClient.js
 * Integrasi Database Real-Time Kampus Komen (STEP 6 Blueprint).
 *
 * Membaca VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY dari environment (.env).
 * Jika variabel .env belum diisi, aplikasi otomatis fallback secara mulus ke
 * penyimpanan localStorage di `src/services/dataService.js` tanpa error console.
 */

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const SUPABASE_CONFIG = {
  url: supabaseUrl,
  anonKey: supabaseAnonKey,
  mode: isSupabaseConfigured ? 'supabase-realtime' : 'localstorage-fallback',
};

/**
 * Lightweight Supabase REST + Realtime helper (zero runtime crash when env empty).
 * Saat siap produksi skala besar, Anda juga dapat memasang `@supabase/supabase-js`
 * dan mengganti `createLightweightClient` dengan `createClient(supabaseUrl, supabaseAnonKey)`.
 */
function createLightweightClient(url, anonKey) {
  const baseHeaders = {
    apikey: anonKey,
    Authorization: `Bearer ${anonKey}`,
    'Content-Type': 'application/json',
    Prefer: 'return=representation',
  };

  return {
    mode: 'supabase-realtime',
    from(table) {
      const endpoint = `${url.replace(/\/+$/, '')}/rest/v1/${table}`;
      return {
        async select(query = '*') {
          const res = await fetch(`${endpoint}?select=${encodeURIComponent(query)}`, {
            headers: baseHeaders,
          });
          const data = await res.json();
          return { data: res.ok ? data : null, error: res.ok ? null : data };
        },
        async insert(payload) {
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: baseHeaders,
            body: JSON.stringify(payload),
          });
          const data = await res.json();
          return { data: res.ok ? data : null, error: res.ok ? null : data };
        },
        async update(patch, matchQuery = '') {
          const res = await fetch(`${endpoint}?${matchQuery}`, {
            method: 'PATCH',
            headers: baseHeaders,
            body: JSON.stringify(patch),
          });
          const data = await res.json();
          return { data: res.ok ? data : null, error: res.ok ? null : data };
        },
        async delete(matchQuery = '') {
          const res = await fetch(`${endpoint}?${matchQuery}`, {
            method: 'DELETE',
            headers: baseHeaders,
          });
          return { error: res.ok ? null : await res.json() };
        },
      };
    },
  };
}

export const supabase = isSupabaseConfigured
  ? createLightweightClient(supabaseUrl, supabaseAnonKey)
  : null;

export function getStorageModeLabel() {
  return isSupabaseConfigured
    ? 'Supabase Realtime Aktif'
    : 'Mode Lokal (Fallback localStorage Otomatis)';
}
