-- ATENEA — Esquema inicial (Fase 0)
-- Tablas base: categories, bookmarks, tags y la relación N:M bookmark_tags.
-- Las políticas RLS y la asociación por usuario se añaden en fases posteriores
-- (Fase 1: RLS de categorías · Fase 6: autenticación y datos por usuario).

-- ---------------------------------------------------------------------------
-- Extensiones
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto"; -- gen_random_uuid()

-- ---------------------------------------------------------------------------
-- categories
-- ---------------------------------------------------------------------------
create table if not exists public.categories (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  slug       text not null,
  color      text not null default '#9fef00',
  created_at timestamptz not null default now()
);

create unique index if not exists categories_slug_key on public.categories (slug);

-- ---------------------------------------------------------------------------
-- bookmarks
-- ---------------------------------------------------------------------------
create table if not exists public.bookmarks (
  id             uuid primary key default gen_random_uuid(),
  url            text not null,
  title          text,
  description    text,
  favicon_url    text,
  screenshot_url text,
  notes          text,
  is_favorite    boolean not null default false,
  status         text not null default 'live', -- live | down | moved
  category_id    uuid references public.categories (id) on delete set null,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists bookmarks_category_id_idx on public.bookmarks (category_id);
create index if not exists bookmarks_created_at_idx on public.bookmarks (created_at desc);

-- ---------------------------------------------------------------------------
-- tags
-- ---------------------------------------------------------------------------
create table if not exists public.tags (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists tags_name_key on public.tags (lower(name));

-- ---------------------------------------------------------------------------
-- bookmark_tags (N:M)
-- ---------------------------------------------------------------------------
create table if not exists public.bookmark_tags (
  bookmark_id uuid not null references public.bookmarks (id) on delete cascade,
  tag_id      uuid not null references public.tags (id) on delete cascade,
  primary key (bookmark_id, tag_id)
);

create index if not exists bookmark_tags_tag_id_idx on public.bookmark_tags (tag_id);

-- ---------------------------------------------------------------------------
-- Trigger: mantener updated_at en bookmarks
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists bookmarks_set_updated_at on public.bookmarks;
create trigger bookmarks_set_updated_at
  before update on public.bookmarks
  for each row
  execute function public.set_updated_at();
