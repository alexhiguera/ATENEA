-- ATENEA — Búsqueda full-text de bookmarks (Fase 4)
-- Columna tsvector generada sobre título + descripción + url, con índice GIN.
-- Usamos la configuración 'simple' (sin stemming) para una biblioteca
-- bilingüe (es/en); combinada con búsqueda por prefijo (`término:*`) da un
-- comportamiento "en vivo" predecible sin depender del idioma.

alter table public.bookmarks
  add column if not exists search_tsv tsvector
  generated always as (
    to_tsvector(
      'simple',
      coalesce(title, '') || ' ' ||
      coalesce(description, '') || ' ' ||
      coalesce(url, '')
    )
  ) stored;

create index if not exists bookmarks_search_tsv_idx
  on public.bookmarks using gin (search_tsv);
