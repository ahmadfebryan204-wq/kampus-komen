# Panduan Arsitektur Supabase Realtime — Kampus Komen

Aplikasi **Kampus Komen** telah terhubung langsung dengan **Supabase Postgres & Realtime** lintas device untuk penonton TikTok & YouTube.

## Ringkasan Arsitektur Produksi
1. **Sinkronisasi Lintas Device Real-Time**:
   - Seluruh suara voting, opsi pilihan (`A/B/C`), poin Perang Fakultas (`faculty_scores`), papan sticky notes Mading, serta Live Activity Ticker disinkronkan secara atomik lewat fungsi RPC Postgres dan disiarkan real-time melalui `supabase_realtime`.
2. **Timer Global Anti-Reset (`ends_at`)**:
   - Batas waktu hitung mundur disimpan sebagai timestamp absolut `ends_at` (`timestamptz`) di tabel `public.episodes`.
   - Membuka halaman `/admin`, me-refresh halaman, atau mengakses dari HP/laptop berbeda **tidak pernah** mereset timer kembali ke 24 jam. Timer hanya dimulai ulang ke 24 jam saat berpindah/me-reset episode baru (atau saat kreator menekan tombol manual **Set Ulang Timer 24 Jam** di `/admin`).
3. **Suara Tanpa Batas Atas (`> 5.000` Tetap Masuk)**:
   - `target_votes` (`5.000`) murni berfungsi sebagai indikator monitoring kreator untuk menyiapkan video episode berikutnya.
   - Fungsi RPC `cast_episode_vote` dan `send_episode_booster` menghitung `total_votes = total_votes + 1` tanpa batas atas (`5.001`, `10.000+`, dst.), lalu otomatis di-reset kembali ke `0` saat kreator mengganti episode melalui `admin_switch_episode_preset`.
4. **Keamanan RLS + Verifikasi PIN Server-Side**:
   - Tabel publik (`episodes`, `students`, `votes`, `mading_notes`, `live_activities`) hanya mengizinkan `SELECT` publik lewat RLS.
   - Seluruh mutasi dilakukan melalui fungsi RPC atomik, dan aksi kreator (`/admin`) memverifikasi PIN terhadap tabel rahasia `private.app_config` di dalam Postgres.

## Variabel Environment Opsional (`.env`)
Project sudah dikonfigurasi dengan URL dan publishable key publik bawaan di `src/lib/supabaseClient.js`. Untuk mengganti ke project Supabase lain secara opsional:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
VITE_ADMIN_PIN=202601
```
