# Kampus Komen — Web Aplikasi Interaktif Komunitas TikTok (Tahap 1–6 Lengkap)

Terinspirasi dari konsep **kampungkomen.id** ("Follow = Jadi Warga"), **Kampus Komen** adalah web aplikasi komunitas interaktif berlatar kehidupan kampus Indonesia ("Follow = Jadi Mahasiswa") di mana penonton video animasi TikTok bersama-sama menyelesaikan masalah cerita di setiap episode.

## Tech Stack
- **React 18 + Vite**
- **Tailwind CSS** (Neo-brutalism ringan / Comic Campus Vibe, Mobile-First)
- **Lucide React** (Ikonografi bersih & tebal)
- **Framer Motion** (Cinematic recording mode, live ticker, corkboard sticky notes, confetti burst, bottom sheet)
- **Zustand** + `/src/services` (`localStorage` + siap produksi dengan **Supabase PostgreSQL & Realtime**)

## Fitur Lengkap (Tahap 1–6)
1. **Dashboard Admin Rahasia `/admin` & Integrasi Supabase (Tahap 6)**:
   - **Akses Rahasia `/admin`** (dilindungi PIN kreator, default: **`123456`**).
   - **Pengaturan Episode Tanpa Ubah Kode + Preset Siap Klik**: Ubah judul, deskripsi, zona gedung bermasalah di peta, target bantuan, & 3 opsi voting; dilengkapi tombol preset kilat untuk pindah dari *"Episode 1 (Proyektor Hilang)"* ke *"Episode 2 (Kantin Kehabisan Nasi & Antrean Membludak)"*.
   - **Mode Rekam TikTok (*Cinematic Recording*)**: Menyembunyikan seluruh tombol admin/simulasi, menganimasikan progress bar penuh ke `100%` + confetti, lalu memunculkan **Pop-Up Hasil Pemenang Voting** siap *screen-record*.
   - **Moderasi Mading**: Tombol **Pin ke Atas** (sorot komentar terbaik di video) dan **Hapus** komentar spam.
   - **Persiapan Database Real-Time**: Tersedia `src/services/supabaseClient.js` dan skema SQL lengkap (`users`, `episodes`, `votes`, `mading_notes`) di [SUPABASE_SETUP.md](./SUPABASE_SETUP.md).
2. **Papan Mading Kampus, Live Ticker & Perang Fakultas (Tahap 5)**:
   - Papan gabus *sticky notes* warna-warni (maks. 140 karakter), filter *Terbaru* & *Paling Ramai*, *Live Activity Ticker* otomatis di atas peta, serta Leaderboard **"Fakultas Paling Kompak"** dengan mahkota & medali Top 3.
3. **Sistem Misi Episode & Penyelesaian Masalah Massal (Tahap 4)**:
   - Progress Bar Kolaborasi Global (`3.420 / 5.000`), efek confetti & angka melompat, bar perbandingan suara 3 warna real-time, anti-spam 1 suara utama + *cooldown* 10 detik, dan Banner Kemenangan 100%.
4. **Identitas Warga & Kartu KTM Digital (Tahap 3)**:
   - Modal onboarding kilat (< 10 detik, tanpa email), 6 fakultas/kubu, 6 avatar SVG ilustratif + warna latar, NIM `2026-KK-XXXX`, kenaikan gelar kontribusi, serta **Download KTM (PNG)** & **Bagikan ke Story (Poster 9:16)**.
5. **Peta Kampus 2D Interaktif (Tahap 2)** & **Fondasi Responsif (Tahap 1)**:
   - Kanvas peta 2D pan/zoom/tap-to-focus, 6 zona gedung kampus, pin tanda seru merah berdenyut, 22 avatar chibi real-time dengan tooltip, dan Bottom Sheet detail gedung.

## Menjalankan Proyek Secara Lokal
```powershell
cd "e:\AntiGravityIDE\dessin dekorasi dan pdd eternal\kampus-komen"
npm.cmd run dev
```
- Halaman Publik: `http://localhost:5173`
- Halaman Admin Kreator: `http://localhost:5173/admin` (PIN Default: `123456`)
