-- Almacenamiento de previsualizaciones (Fase 3).
--
-- Las capturas que devuelve Microlink caducan en ~18 h (cabecera `expires`),
-- así que no sirven para guardarlas en `bookmarks.screenshot_url`. Este bucket
-- guarda una copia permanente. Las `og:image` NO se copian aquí: las aloja el
-- propio sitio y no caducan.
--
-- Lectura pública: las cards las pintan con <img src>, sin sesión. No contienen
-- datos privados (son capturas de webs públicas), pero la ruta incluye el
-- owner_id para que cada usuario solo pueda escribir en su carpeta.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'previews',
  'previews',
  true,
  2097152, -- 2 MB: las capturas rondan 500 kB
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do nothing;

-- La primera carpeta de la ruta es el owner_id: previews/<uid>/<bookmark_id>.png
create policy "previews_insert_own"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'previews'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "previews_update_own"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'previews'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "previews_delete_own"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'previews'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "previews_read_public"
  on storage.objects for select to public
  using (bucket_id = 'previews');
