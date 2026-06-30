-- ATENEA — Fase 8: colecciones / listas transversales.
--
-- Una web puede estar en varias listas (relación N:M), de forma transversal a
-- las categorías (que son 1:N). Aisladas por usuario con el mismo patrón de RLS
-- que el resto (`owner_id = auth.uid()`, `default auth.uid()`).

-- ---------------------------------------------------------------------------
-- collections
-- ---------------------------------------------------------------------------
create table if not exists public.collections (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null references auth.users (id) on delete cascade
               default auth.uid(),
  name       text not null,
  slug       text not null,
  created_at timestamptz not null default now()
);

create unique index if not exists collections_owner_slug_key
  on public.collections (owner_id, slug);
create index if not exists collections_owner_id_idx
  on public.collections (owner_id);

-- ---------------------------------------------------------------------------
-- collection_bookmarks (N:M)
-- ---------------------------------------------------------------------------
create table if not exists public.collection_bookmarks (
  collection_id uuid not null references public.collections (id) on delete cascade,
  bookmark_id   uuid not null references public.bookmarks (id) on delete cascade,
  primary key (collection_id, bookmark_id)
);

create index if not exists collection_bookmarks_bookmark_id_idx
  on public.collection_bookmarks (bookmark_id);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.collections          enable row level security;
alter table public.collection_bookmarks enable row level security;

create policy "collections_select_own" on public.collections
  for select to authenticated using (owner_id = auth.uid());
create policy "collections_insert_own" on public.collections
  for insert to authenticated with check (owner_id = auth.uid());
create policy "collections_update_own" on public.collections
  for update to authenticated using (owner_id = auth.uid())
  with check (owner_id = auth.uid());
create policy "collections_delete_own" on public.collections
  for delete to authenticated using (owner_id = auth.uid());

-- collection_bookmarks: accesible solo si la colección es del usuario.
create policy "collection_bookmarks_select_own" on public.collection_bookmarks
  for select to authenticated using (
    exists (
      select 1 from public.collections c
      where c.id = collection_id and c.owner_id = auth.uid()
    )
  );
create policy "collection_bookmarks_insert_own" on public.collection_bookmarks
  for insert to authenticated with check (
    exists (
      select 1 from public.collections c
      where c.id = collection_id and c.owner_id = auth.uid()
    )
  );
create policy "collection_bookmarks_delete_own" on public.collection_bookmarks
  for delete to authenticated using (
    exists (
      select 1 from public.collections c
      where c.id = collection_id and c.owner_id = auth.uid()
    )
  );
