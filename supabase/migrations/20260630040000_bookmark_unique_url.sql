-- ATENEA — Fase 7: evitar webs duplicadas por usuario.
--
-- La URL se guarda ya normalizada (src/lib/bookmarks/url.ts: esquema, host en
-- minúsculas, sin tracking, sin barra final), así que un índice único por
-- (owner_id, url) basta para detectar duplicados al añadir o importar.
create unique index if not exists bookmarks_owner_url_key
  on public.bookmarks (owner_id, url);
