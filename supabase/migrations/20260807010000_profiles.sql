-- Perfiles públicos: nombre de usuario y avatar generado.
--
-- El nombre es OPCIONAL. Mientras no se elija uno, la app sigue mostrando el
-- email; al elegirlo, pasa a ser el identificador principal — pero el email no
-- se sustituye en la base de datos, sigue viviendo en `auth.users`.
--
-- El avatar no es una imagen subida sino una rejilla de píxeles derivada de una
-- semilla (ver `src/lib/profile/avatar.ts`). Es una decisión de sostenibilidad:
-- la app es gratuita y de código abierto, así que su coste no puede crecer con
-- el número de usuarios.
--
-- La unicidad se impone AQUÍ, con un índice único sobre `lower(username)`, no
-- en la aplicación: dos altas simultáneas con el mismo nombre pasarían
-- cualquier comprobación previa que hagamos en código. Es de cara al sistema
-- colaborativo futuro, donde el nombre identificará a la persona.

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  username    text,
  -- Avatar generado: se guarda solo la semilla (8 hex), no una imagen. El
  -- dibujo se reconstruye igual en todas partes desde ella, así que la app no
  -- necesita almacenamiento y su coste no crece con el número de usuarios.
  avatar_seed text not null default lpad(to_hex((random() * 4294967295)::bigint), 8, '0'),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  -- 3–24 caracteres, minúsculas, dígitos, guion y guion bajo; ha de empezar
  -- por letra. Se valida también en el cliente, pero la BD es la que manda.
  constraint profiles_username_format check (
    username is null or username ~ '^[a-z][a-z0-9_-]{2,23}$'
  ),
  constraint profiles_avatar_seed_format check (avatar_seed ~ '^[0-9a-f]{8}$')
);

-- Unicidad insensible a mayúsculas: "Alex" y "alex" son la misma persona.
create unique index if not exists profiles_username_key
  on public.profiles (lower(username))
  where username is not null;

alter table public.profiles enable row level security;

-- Lectura pública: en el sistema colaborativo habrá que resolver el nombre de
-- otros usuarios. Solo se exponen nombre y avatar, nunca el email.
drop policy if exists "profiles_select_all" on public.profiles;
create policy "profiles_select_all"
  on public.profiles for select to authenticated
  using (true);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert to authenticated
  with check (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- `updated_at` automático.
create or replace function public.touch_profile_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_profile_updated_at();

-- El alta de usuario ya creaba las categorías por defecto; ahora también su
-- perfil (sin nombre: se elige después, si se quiere).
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

  insert into public.profiles (id) values (new.id)
    on conflict (id) do nothing;

  return new;
end;
$$;

-- Perfiles para los usuarios que ya existían antes de esta migración.
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

-- No hay bucket de avatares a propósito: al guardar solo la semilla, la app no
-- almacena ni sirve imágenes de usuario. Cero coste de almacenamiento, cero
-- ancho de banda y ningún contenido subido que haya que moderar.
