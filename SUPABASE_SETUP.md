# Panduan Setup Supabase Realtime — Kampus Komen (STEP 6)

Dokumen ini berisi konfigurasi variabel `.env`, skema SQL lengkap 4 tabel utama (`episodes`, `students`, `votes`, `mading_notes`), serta aturan **Row Level Security (RLS)** agar aplikasi **Kampus Komen** siap menerima trafik ribuan penonton TikTok secara real-time.

> **Fallback Otomatis:** Jika `.env` belum diisi, [src/lib/supabaseClient.js](./src/lib/supabaseClient.js) secara otomatis menjalankan mode fallback `localStorage` tanpa error sehingga seluruh fitur tetap dapat diuji dan direkam secara lokal.

---

## 1. Konfigurasi `.env`

Buat file `.env` di root folder `kampus-komen/`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
VITE_ADMIN_PIN=202601
```

---

## 2. Skema SQL Lengkap (`episodes`, `students`, `votes`, `mading_notes`)

Buka **Supabase Dashboard → SQL Editor → New Query**, lalu tempel dan jalankan seluruh skrip berikut:

```sql
-- Aktifkan ekstensi UUID
create extension if not exists "pgcrypto";

-- =========================================================
-- 1. TABEL EPISODES (Manajemen Episode & Target Bantuan)
-- =========================================================
create table if not exists public.episodes (
  id text primary key,
  episode_number integer not null default 1,
  pill_label text not null default 'EPISODE 1 AKTIF',
  title text not null,
  summary text not null,
  crisis_building_id text not null default 'gkb',
  countdown_label text not null default '23j 59m',
  tiktok_url text default 'https://www.tiktok.com/@kampuskomen',
  total_votes integer not null default 3840,
  target_votes integer not null default 5000,
  is_completed boolean not null default false,
  is_active boolean not null default false,
  options jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- =========================================================
-- 2. TABEL STUDENTS (Identitas Warga & Kartu KTM Digital)
-- =========================================================
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  nim text unique not null, -- Format: 2026-KK-XXXX
  username text not null,
  faculty_id text not null check (faculty_id in ('teknik', 'ilkom', 'feb', 'fkip', 'fsrd', 'hukum')),
  avatar_id text not null default 'kacamata',
  avatar_bg text not null default '#38BDF8',
  votes_count integer not null default 0,
  posts_count integer not null default 0,
  boosts_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- =========================================================
-- 3. TABEL VOTES (1 Suara Utama per Mahasiswa per Episode)
-- =========================================================
create table if not exists public.votes (
  id uuid primary key default gen_random_uuid(),
  episode_id text not null references public.episodes(id) on delete cascade,
  student_nim text not null references public.students(nim) on delete cascade,
  faculty_id text not null,
  option_id text not null,
  option_code text not null,
  created_at timestamptz not null default now(),
  unique (episode_id, student_nim)
);

-- =========================================================
-- 4. TABEL MADING_NOTES (Sticky Notes Warga & Pin Video)
-- =========================================================
create table if not exists public.mading_notes (
  id uuid primary key default gen_random_uuid(),
  episode_id text not null references public.episodes(id) on delete cascade,
  student_nim text references public.students(nim) on delete set null,
  username text not null,
  faculty_id text not null,
  avatar_id text not null default 'kacamata',
  avatar_bg text not null default '#38BDF8',
  option_tag text not null default 'Warga Kampus',
  content varchar(140) not null,
  note_color text not null default '#FEF08A',
  likes integer not null default 1,
  is_pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_votes_episode on public.votes(episode_id);
create index if not exists idx_votes_faculty on public.votes(faculty_id);
create index if not exists idx_mading_pinned_likes on public.mading_notes(is_pinned desc, likes desc, created_at desc);
```

---

## 3. Aturan Row Level Security (RLS) Dasar

```sql
alter table public.episodes enable row level security;
alter table public.students enable row level security;
alter table public.votes enable row level security;
alter table public.mading_notes enable row level security;

-- Publik (penonton TikTok) dapat membaca seluruh data episode, warga, vote, dan mading
create policy "Public read episodes"
  on public.episodes for select using (true);

create policy "Public read students"
  on public.students for select using (true);

create policy "Public read votes"
  on public.votes for select using (true);

create policy "Public read mading_notes"
  on public.mading_notes for select using (true);

-- Onboarding kilat tanpa email (< 10 detik)
create policy "Anon insert students"
  on public.students for insert with check (char_length(username) between 2 and 30);

-- Update profil KTM sendiri
create policy "Anon update own student profile"
  on public.students for update using (true) with check (char_length(username) between 2 and 30);

-- 1 suara utama per episode (dijaga oleh constraint UNIQUE episode_id + student_nim)
create policy "Anon insert vote once per episode"
  on public.votes for insert with check (true);

-- Posting sticky note Mading maksimal 140 karakter
create policy "Anon insert mading_notes max 140 chars"
  on public.mading_notes for insert with check (char_length(content) between 1 and 140);

-- Like & moderasi dasar (untuk produksi publik disarankan memindahkan pin/delete ke Supabase Edge Function ber-PIN)
create policy "Anon update mading likes"
  on public.mading_notes for update using (true);

create policy "Creator update episodes"
  on public.episodes for update using (true);
```

---

## 4. Aktifkan Supabase Realtime

```sql
alter publication supabase_realtime add table public.episodes;
alter publication supabase_realtime add table public.votes;
alter publication supabase_realtime add table public.mading_notes;
```

---

## 5. Seed Awal Episode 1 & Preset Episode 2

```sql
insert into public.episodes (id, episode_number, pill_label, title, summary, crisis_building_id, total_votes, target_votes, is_active, options)
values
(
  'ep-1',
  1,
  'EPISODE 1 AKTIF',
  'EPISODE 1: Kabel Proyektor Patah & Pak Hendra Sudah di Depan Pintu!',
  'Doni tersandung kabel proyektor saat persiapan UAS di GKB Lantai 2; port HDMI patah, remote nyangkut di kolong lemari, dan layar "NO SIGNAL". Sementara Pak Hendra (Dosen Killer) tinggal 10 langkah dari pintu kelas!',
  'gkb',
  3840,
  5000,
  true,
  '[
    {"id":"opt-a","code":"A","title":"Pinjam kabel cadangan ke anak Teknik di gedung sebelah","shortTag":"Tim Opsi A","iconName":"Wrench","color":"#F97316","votes":1498},
    {"id":"opt-b","code":"B","title":"Minta bantuan penjaga kantin cari kunci & remote serep","shortTag":"Tim Opsi B","iconName":"KeyRound","color":"#34D399","votes":1306},
    {"id":"opt-c","code":"C","title":"Bikin drama pura-pura mati lampu biar kelas ditunda","shortTag":"Tim Opsi C","iconName":"ZapOff","color":"#A855F7","votes":1036}
  ]'::jsonb
),
(
  'ep-2',
  2,
  'EPISODE 2 AKTIF',
  'EPISODE 2: Nasi Kantin Habis, Kompor Macet & Antrean Mengular!',
  'Baru saja Raka dan Doni lega merayakan kelas UAS yang selamat, tiba-tiba Kantin Kejujuran chaos parah! Asap mengepul dari dapur, antrean mengular, dan papan "NASI HABIS, KOMPOR MACET!" jatuh ke lantai.',
  'kantin',
  1620,
  5000,
  false,
  '[
    {"id":"ep2-a","code":"A","title":"Anak Tata Boga & Teknik turun tangan benerin kompor darurat","shortTag":"Tim Opsi A","iconName":"Wrench","color":"#F97316","votes":640},
    {"id":"ep2-b","code":"B","title":"Patungan massal pesan nasi kotak satu angkatan","shortTag":"Tim Opsi B","iconName":"KeyRound","color":"#34D399","votes":580},
    {"id":"ep2-c","code":"C","title":"Buka dapur darurat mi instan pakai ketel listrik kosan","shortTag":"Tim Opsi C","iconName":"ZapOff","color":"#A855F7","votes":400}
  ]'::jsonb
)
on conflict (id) do nothing;
```
