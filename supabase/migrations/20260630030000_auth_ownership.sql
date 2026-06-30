-- ATENEA — Fase 6: propiedad por usuario + RLS endurecido
--
-- Asocia `categories` y `bookmarks` a `auth.users`, sustituye las políticas
-- permisivas temporales (Fase 1) por aislamiento por usuario
-- (`owner_id = auth.uid()`) y crea las categorías por defecto para cada
-- usuario nuevo mediante un trigger en `auth.users`.
--
-- ⚠️ Los datos locales previos (sin `owner_id`) quedarán invisibles bajo el
-- nuevo RLS. En local, reinicia con `npm run up` / `supabase db reset` y crea
-- una cuenta: el trigger generará tus categorías por defecto.

-- ---------------------------------------------------------------------------
-- 1) Columna owner_id (con DEFAULT auth.uid() para que los inserts del cliente
--    autenticado la rellenen solos y pasen el WITH CHECK de RLS).
-- ---------------------------------------------------------------------------
alter table public.categories
  add column if not exists owner_id uuid
    references auth.users (id) on delete cascade
    default auth.uid();

alter table public.bookmarks
  add column if not exists owner_id uuid
    references auth.users (id) on delete cascade
    default auth.uid();

create index if not exists categories_owner_id_idx on public.categories (owner_id);
create index if not exists bookmarks_owner_id_idx on public.bookmarks (owner_id);

-- ---------------------------------------------------------------------------
-- 2) El slug de categoría pasa a ser único POR USUARIO (antes era global).
-- ---------------------------------------------------------------------------
drop index if exists public.categories_slug_key;
create unique index if not exists categories_owner_slug_key
  on public.categories (owner_id, slug);

-- ---------------------------------------------------------------------------
-- 3) Políticas RLS por usuario (sustituyen a las permisivas temporales).
-- ---------------------------------------------------------------------------
drop policy if exists "temp_all_categories" on public.categories;
drop policy if exists "temp_all_bookmarks" on public.bookmarks;
drop policy if exists "temp_all_tags" on public.tags;
drop policy if exists "temp_all_bookmark_tags" on public.bookmark_tags;

-- categories: cada usuario solo ve y gestiona las suyas.
create policy "categories_select_own" on public.categories
  for select to authenticated using (owner_id = auth.uid());
create policy "categories_insert_own" on public.categories
  for insert to authenticated with check (owner_id = auth.uid());
create policy "categories_update_own" on public.categories
  for update to authenticated using (owner_id = auth.uid())
  with check (owner_id = auth.uid());
create policy "categories_delete_own" on public.categories
  for delete to authenticated using (owner_id = auth.uid());

-- bookmarks: igual que categorías.
create policy "bookmarks_select_own" on public.bookmarks
  for select to authenticated using (owner_id = auth.uid());
create policy "bookmarks_insert_own" on public.bookmarks
  for insert to authenticated with check (owner_id = auth.uid());
create policy "bookmarks_update_own" on public.bookmarks
  for update to authenticated using (owner_id = auth.uid())
  with check (owner_id = auth.uid());
create policy "bookmarks_delete_own" on public.bookmarks
  for delete to authenticated using (owner_id = auth.uid());

-- tags: vocabulario compartido (sin owner). Cualquier autenticado puede leer y
-- crear etiquetas; lo sensible —qué bookmark tiene qué etiqueta— se protege en
-- bookmark_tags.
create policy "tags_select_auth" on public.tags
  for select to authenticated using (true);
create policy "tags_insert_auth" on public.tags
  for insert to authenticated with check (true);

-- bookmark_tags: accesible solo si el bookmark pertenece al usuario.
create policy "bookmark_tags_select_own" on public.bookmark_tags
  for select to authenticated using (
    exists (
      select 1 from public.bookmarks b
      where b.id = bookmark_id and b.owner_id = auth.uid()
    )
  );
create policy "bookmark_tags_insert_own" on public.bookmark_tags
  for insert to authenticated with check (
    exists (
      select 1 from public.bookmarks b
      where b.id = bookmark_id and b.owner_id = auth.uid()
    )
  );
create policy "bookmark_tags_delete_own" on public.bookmark_tags
  for delete to authenticated using (
    exists (
      select 1 from public.bookmarks b
      where b.id = bookmark_id and b.owner_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- 4) Categorías por defecto para cada usuario nuevo (trigger en auth.users).
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.categories (owner_id, name, slug, color) values
    (new.id, 'Herramientas IA', 'herramientas-ia', '#a78bfa'),
    (new.id, 'Diseño & UI',     'diseno-ui',       '#2ee6d6'),
    (new.id, 'Desarrollo',      'desarrollo',      '#3b82f6'),
    (new.id, 'Seguridad',       'seguridad',       '#ff5d6c'),
    (new.id, 'Recursos',        'recursos',        '#ffb13b');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
