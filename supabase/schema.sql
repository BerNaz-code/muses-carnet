-- Muses - Supabase schema
-- Run this in the Supabase SQL editor (or via migrations).

-- Extensions (for gen_random_uuid)
create extension if not exists "pgcrypto";

-- =========================
-- Tables
-- =========================

create table if not exists public.muses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  side text not null check (side in ('femme', 'homme')),
  category text,
  known_for text,
  comment text,
  mood text not null default 'like' check (mood in ('wife', 'like', 'meh')),
  country text, -- ISO 3166-1 alpha-2
  birth_date date,
  image_path text, -- storage object path in the 'muse-photos' bucket
  created_at timestamptz not null default now()
);

create table if not exists public.muse_photos (
  id uuid primary key default gen_random_uuid(),
  muse_id uuid not null references public.muses(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  image_path text not null,
  created_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists muses_user_id_idx on public.muses(user_id);
create index if not exists muses_user_side_idx on public.muses(user_id, side);
create index if not exists muses_created_at_idx on public.muses(created_at desc);
create index if not exists muse_photos_muse_id_idx on public.muse_photos(muse_id);
create index if not exists muse_photos_user_id_idx on public.muse_photos(user_id);

-- =========================
-- Row Level Security (RLS)
-- =========================

alter table public.muses enable row level security;
alter table public.muse_photos enable row level security;

-- muses: owner-only CRUD
drop policy if exists "Muses are viewable by owner" on public.muses;
create policy "Muses are viewable by owner"
  on public.muses for select
  using (auth.uid() = user_id);

drop policy if exists "Muses are insertable by owner" on public.muses;
create policy "Muses are insertable by owner"
  on public.muses for insert
  with check (auth.uid() = user_id);

drop policy if exists "Muses are updatable by owner" on public.muses;
create policy "Muses are updatable by owner"
  on public.muses for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Muses are deletable by owner" on public.muses;
create policy "Muses are deletable by owner"
  on public.muses for delete
  using (auth.uid() = user_id);

-- muse_photos: owner-only CRUD, and must belong to a muse owned by the same user
drop policy if exists "Muse photos are viewable by owner" on public.muse_photos;
create policy "Muse photos are viewable by owner"
  on public.muse_photos for select
  using (auth.uid() = user_id);

drop policy if exists "Muse photos are insertable by owner" on public.muse_photos;
create policy "Muse photos are insertable by owner"
  on public.muse_photos for insert
  with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.muses m
      where m.id = muse_id and m.user_id = auth.uid()
    )
  );

drop policy if exists "Muse photos are updatable by owner" on public.muse_photos;
create policy "Muse photos are updatable by owner"
  on public.muse_photos for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Muse photos are deletable by owner" on public.muse_photos;
create policy "Muse photos are deletable by owner"
  on public.muse_photos for delete
  using (auth.uid() = user_id);

-- =========================
-- Storage (private bucket)
-- =========================
-- Create a PRIVATE bucket named 'muse-photos'.
-- You can do this in the Dashboard (Storage > New bucket, uncheck "Public")
-- or via SQL below (storage schema):

insert into storage.buckets (id, name, public)
values ('muse-photos', 'muse-photos', false)
on conflict (id) do nothing;

-- Storage RLS policies.
-- Files are stored under: {user_id}/{filename}
-- This restricts access to the owner's own folder.

drop policy if exists "Muse photos bucket: read own" on storage.objects;
create policy "Muse photos bucket: read own"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'muse-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Muse photos bucket: insert own" on storage.objects;
create policy "Muse photos bucket: insert own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'muse-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Muse photos bucket: update own" on storage.objects;
create policy "Muse photos bucket: update own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'muse-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'muse-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Muse photos bucket: delete own" on storage.objects;
create policy "Muse photos bucket: delete own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'muse-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
