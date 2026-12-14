-- AFTERHOURS initial Supabase schema
-- Run this whole file in Supabase SQL Editor.
-- Security: users cannot change their own role; admin assignment is privileged SQL only.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  );
$$;

create table if not exists public.playlists (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  mood text,
  genre text,
  cover_url text,
  is_published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  artist text,
  genre text,
  mood text,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  bpm numeric(6,2) check (bpm is null or bpm > 0),
  audio_path text,
  artwork_url text,
  is_published boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.playlist_tracks (
  playlist_id uuid not null references public.playlists(id) on delete cascade,
  track_id uuid not null references public.tracks(id) on delete cascade,
  position integer not null default 0 check (position >= 0),
  primary key (playlist_id, track_id)
);

create table if not exists public.favorites (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  track_id uuid not null references public.tracks(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, track_id)
);

create table if not exists public.saved_sets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.saved_set_tracks (
  saved_set_id uuid not null references public.saved_sets(id) on delete cascade,
  track_id uuid not null references public.tracks(id) on delete cascade,
  position integer not null default 0 check (position >= 0),
  primary key (saved_set_id, track_id)
);

create table if not exists public.listening_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  track_id uuid references public.tracks(id) on delete set null,
  playlist_id uuid references public.playlists(id) on delete set null,
  played_at timestamptz not null default now()
);

create index if not exists idx_tracks_published on public.tracks (is_published);
create index if not exists idx_playlists_published on public.playlists (is_published);
create index if not exists idx_history_user_played on public.listening_history (user_id, played_at desc);

alter table public.profiles enable row level security;
alter table public.playlists enable row level security;
alter table public.tracks enable row level security;
alter table public.playlist_tracks enable row level security;
alter table public.favorites enable row level security;
alter table public.saved_sets enable row level security;
alter table public.saved_set_tracks enable row level security;
alter table public.listening_history enable row level security;

-- Profiles: authenticated users may read their own profile. Role is not client-editable.
drop policy if exists "profiles read own" on public.profiles;
create policy "profiles read own" on public.profiles
for select to authenticated using (id = (select auth.uid()));
drop policy if exists "profiles admin read all" on public.profiles;
create policy "profiles admin read all" on public.profiles
for select to authenticated using (public.is_admin());

-- Public catalogue is readable only when published; admins manage catalogue.
drop policy if exists "published playlists readable" on public.playlists;
create policy "published playlists readable" on public.playlists
for select to anon, authenticated using (is_published or public.is_admin());
drop policy if exists "admin manages playlists" on public.playlists;
create policy "admin manages playlists" on public.playlists
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "published tracks readable" on public.tracks;
create policy "published tracks readable" on public.tracks
for select to anon, authenticated using (is_published or public.is_admin());
drop policy if exists "admin manages tracks" on public.tracks;
create policy "admin manages tracks" on public.tracks
for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "published playlist tracks readable" on public.playlist_tracks;
create policy "published playlist tracks readable" on public.playlist_tracks
for select to anon, authenticated using (
  exists (select 1 from public.playlists p where p.id = playlist_id and (p.is_published or public.is_admin()))
);
drop policy if exists "admin manages playlist tracks" on public.playlist_tracks;
create policy "admin manages playlist tracks" on public.playlist_tracks
for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Personal data: strictly scoped to the signed-in owner.
drop policy if exists "users manage own favorites" on public.favorites;
create policy "users manage own favorites" on public.favorites
for all to authenticated using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "users manage own saved sets" on public.saved_sets;
create policy "users manage own saved sets" on public.saved_sets
for all to authenticated using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "users manage own saved set tracks" on public.saved_set_tracks;
create policy "users manage own saved set tracks" on public.saved_set_tracks
for all to authenticated using (
  exists (select 1 from public.saved_sets s where s.id = saved_set_id and s.user_id = (select auth.uid()))
)
with check (
  exists (select 1 from public.saved_sets s where s.id = saved_set_id and s.user_id = (select auth.uid()))
);

drop policy if exists "users manage own listening history" on public.listening_history;
create policy "users manage own listening history" on public.listening_history
for all to authenticated using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- Create a private bucket for licensed audio uploads. Public playback URLs are not enabled by default.
insert into storage.buckets (id, name, public)
values ('licensed-audio', 'licensed-audio', false)
on conflict (id) do nothing;

drop policy if exists "admins upload licensed audio" on storage.objects;
create policy "admins upload licensed audio" on storage.objects
for insert to authenticated with check (bucket_id = 'licensed-audio' and public.is_admin());
drop policy if exists "admins update licensed audio" on storage.objects;
create policy "admins update licensed audio" on storage.objects
for update to authenticated using (bucket_id = 'licensed-audio' and public.is_admin())
with check (bucket_id = 'licensed-audio' and public.is_admin());
drop policy if exists "admins delete licensed audio" on storage.objects;
create policy "admins delete licensed audio" on storage.objects
for delete to authenticated using (bucket_id = 'licensed-audio' and public.is_admin());
drop policy if exists "admins read licensed audio" on storage.objects;
create policy "admins read licensed audio" on storage.objects
for select to authenticated using (bucket_id = 'licensed-audio' and public.is_admin());

-- After signing up, assign the first admin manually in SQL Editor:
-- update public.profiles set role = 'admin'
-- where id = (select id from auth.users where email = 'YOUR_EMAIL');


-- AFTERHOURS segment-aware licensed audio library
alter table public.tracks
  add column if not exists language text,
  add column if not exists segment_start_seconds integer not null default 0,
  add column if not exists segment_end_seconds integer;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'tracks_segment_start_nonnegative') then
    alter table public.tracks add constraint tracks_segment_start_nonnegative check (segment_start_seconds >= 0);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'tracks_segment_end_after_start') then
    alter table public.tracks add constraint tracks_segment_end_after_start
      check (segment_end_seconds is null or segment_end_seconds > segment_start_seconds);
  end if;
end $$;

-- Published catalogue audio is intentionally public so the browser audio element can stream it.
-- Only administrators can upload, replace or delete files.
update storage.buckets set public = true where id = 'licensed-audio';

drop policy if exists "admins upload licensed audio" on storage.objects;
create policy "admins upload licensed audio" on storage.objects
for insert to authenticated
with check (bucket_id = 'licensed-audio' and public.is_admin());

drop policy if exists "admins update licensed audio" on storage.objects;
create policy "admins update licensed audio" on storage.objects
for update to authenticated
using (bucket_id = 'licensed-audio' and public.is_admin())
with check (bucket_id = 'licensed-audio' and public.is_admin());

drop policy if exists "admins delete licensed audio" on storage.objects;
create policy "admins delete licensed audio" on storage.objects
for delete to authenticated
using (bucket_id = 'licensed-audio' and public.is_admin());

create index if not exists idx_tracks_language_mood on public.tracks (language, mood) where is_published = true;
