-- ATENEA — RLS (Fase 1)
-- Habilita Row Level Security en todas las tablas y define políticas.
--
-- ⚠️ TEMPORAL: hasta la Fase 6 (Auth) no hay usuarios, así que las políticas
-- son PERMISIVAS (permiten todo a los roles anon/authenticated) para que la app
-- funcione con la clave anónima. En la Fase 6 se añadirá `owner_id → auth.users`
-- y estas políticas se sustituirán por `owner_id = auth.uid()`.

-- ---------------------------------------------------------------------------
-- Habilitar RLS
-- ---------------------------------------------------------------------------
alter table public.categories    enable row level security;
alter table public.bookmarks     enable row level security;
alter table public.tags          enable row level security;
alter table public.bookmark_tags enable row level security;

-- ---------------------------------------------------------------------------
-- Políticas permisivas temporales (una por tabla, para todas las operaciones)
-- ---------------------------------------------------------------------------
create policy "temp_all_categories" on public.categories
  for all to anon, authenticated using (true) with check (true);

create policy "temp_all_bookmarks" on public.bookmarks
  for all to anon, authenticated using (true) with check (true);

create policy "temp_all_tags" on public.tags
  for all to anon, authenticated using (true) with check (true);

create policy "temp_all_bookmark_tags" on public.bookmark_tags
  for all to anon, authenticated using (true) with check (true);
