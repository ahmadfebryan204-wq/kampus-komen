/**
 * src/lib/supabaseClient.js
 * Integrasi Database Real-Time Kampus Komen (Supabase Postgres + Realtime).
 *
 * Menggunakan URL project publik dan publishable key Supabase (aman di browser karena
 * seluruh akses tabel dijaga ketat oleh Row Level Security read-only + fungsi RPC atomik
 * serta verifikasi PIN kreator di skema private Postgres).
 */

import { createClient } from '@supabase/supabase-js';

const DEFAULT_PUBLIC_SUPABASE_URL = 'https://qsknphikuhuzaduuxtoc.supabase.co';
const DEFAULT_PUBLIC_PUBLISHABLE_KEY =
  'sb_publishable_MeQ5lv44LlR9aoouRwx2gA_-zX5l9BY';

const isExplicitlyDisabled =
  String(import.meta.env.VITE_DISABLE_SUPABASE || '').toLowerCase() === 'true';

const supabaseUrl = isExplicitlyDisabled
  ? ''
  : (import.meta.env.VITE_SUPABASE_URL || DEFAULT_PUBLIC_SUPABASE_URL).trim();

const supabaseAnonKey = isExplicitlyDisabled
  ? ''
  : (
      import.meta.env.VITE_SUPABASE_ANON_KEY || DEFAULT_PUBLIC_PUBLISHABLE_KEY
    ).trim();

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const SUPABASE_CONFIG = {
  url: supabaseUrl,
  anonKey: supabaseAnonKey,
  mode: isSupabaseConfigured ? 'supabase-realtime' : 'localstorage-fallback',
};

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      realtime: {
        params: {
          eventsPerSecond: 10,
        },
      },
    })
  : null;

export function getStorageModeLabel() {
  return isSupabaseConfigured
    ? 'Supabase Realtime Aktif (Lintas Device)'
    : 'Mode Lokal (Fallback localStorage Otomatis)';
}
