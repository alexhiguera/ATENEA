# 🏗️ ARCHITECTURE

Estructura del proyecto y decisiones técnicas de ATENEA. Documento vivo: se
actualiza conforme avanzan las fases del [ROADMAP](./ROADMAP.md).

---

## 🧭 Visión general

ATENEA es una app web (Next.js App Router) con Supabase como backend
(PostgreSQL + Auth). **Toda la lectura ocurre en Server Components** que llaman a
módulos marcados `server-only`; **toda la escritura ocurre en Server Actions**.
No hay acceso a datos desde el cliente. La extracción de metadatos de URLs se
hace en un Route Handler que llama a Microlink (Fase 2).

```
Usuario ──▶ Next.js (App Router)
                │
                ├─ / ......... landing pública de marketing (GSAP, estática)
                ├─ /app ...... biblioteca (protegida por proxy.ts)
                │   └─ nuevo · ajustes · profile
                │
                ├─ Server Components ──▶ queries.ts (server-only) ─┐
                ├─ Server Actions ─────▶ actions.ts ───────────────┼─▶ Supabase ─▶ Postgres (RLS)
                └─ Route Handlers ─────▶ Microlink (metadatos) ────┘
```

> **Multiusuario (entregado en la Fase 6).** Cada usuario tiene su biblioteca
> privada: las tablas llevan `owner_id → auth.users` con `default auth.uid()` y
> **RLS** por operación aísla los datos por cuenta. `/app` está protegida en
> [`src/proxy.ts`](../src/proxy.ts) — Next 16 renombró `middleware.ts` a
> `proxy.ts`.
>
> **RLS es la frontera de autorización real del producto.** Los Server Actions
> apenas comprueban permisos por su cuenta porque la base de datos ya lo hace.
> Esa decisión es la que hace viable el rumbo móvil (ver abajo), y también la que
> convierte los tests de políticas RLS en los más valiosos que faltan.

### 📱 Rumbo: la app móvil hablará directo con Supabase

Decisión tomada en la revisión de 2026-08-07 ([`AUDIT.md`](./AUDIT.md), bloque
`M`). El futuro cliente nativo usará `supabase-js` + PKCE contra **RLS**, sin API
REST propia ni BFF: con el JWT del usuario obtiene exactamente las mismas
garantías que la web, sin una segunda superficie de autorización que mantener
sincronizada.

La consecuencia es exigente y condiciona cómo se escribe código desde ya:

> **Ninguna invariante puede vivir solo en un Server Action**, porque el móvil no
> ejecuta ese TypeScript. Las reglas bajan a Postgres: `check` constraints,
> `not null`, y funciones **RPC** para las escrituras multipaso. Los Server
> Actions quedan como envoltorio fino que traduce errores a copy en español.

Se ejecuta en la Fase 12 del [ROADMAP](./ROADMAP.md). Capacitor y React Native
siguen fuera de alcance.

---

## 📁 Estructura de carpetas

```
atenea/
├── .github/workflows/      # CI, seguridad, sync de la wiki
├── .githooks/post-commit   # actualiza el mapa de Graphify
├── docs/                   # TODA la documentación (markdown en MAYÚSCULAS)
│   ├── ARCHITECTURE.md · AUDIT.md · CHANGELOG.md · CONTRIBUTING.md
│   └── DEPLOYMENT.md · DESIGN_SYSTEM.md · GRAPHIFY.md · ROADMAP.md
├── scripts/
│   └── up.sh               # `npm run up`: reinicia Supabase local + dev
├── public/                 # estáticos (icon.svg)
├── src/
│   ├── proxy.ts            # sesión + protección de /app (antes middleware.ts)
│   ├── app/                # rutas (App Router)
│   │   ├── layout.tsx      # fuentes, tema anti-FOUC, Analytics
│   │   ├── page.tsx        # / → landing pública de marketing (GSAP)
│   │   ├── manifest.ts     # PWA
│   │   ├── login/ signup/  # pantallas de auth
│   │   ├── app/            # biblioteca (protegida)
│   │   │   ├── page.tsx    # /app
│   │   │   └── nuevo/ ajustes/ profile/
│   │   ├── globals.css     # tokens del sistema de diseño (@theme)
│   │   └── api/            # Route Handlers (fetch-meta, export)
│   ├── components/
│   │   ├── ui/             # primitivas — se añaden bajo demanda
│   │   ├── layout/         # AppShell, Sidebar, Topbar, navegación
│   │   ├── library/        # tarjetas, filas, detalle, filtros, búsqueda
│   │   ├── profile/        # avatar generado e identidad
│   │   ├── auth/           # formulario de login/registro
│   │   └── landing/        # secciones animadas de la landing (GSAP)
│   ├── lib/
│   │   ├── utils.ts        # cn() (clsx + tailwind-merge)
│   │   ├── filters.ts      # filtros de la biblioteca en la URL
│   │   ├── markdown.ts     # render propio de notas (escapado primero)
│   │   ├── gsap.ts         # registro central de GSAP + ScrollTrigger
│   │   ├── supabase/       # client · server · middleware · types
│   │   └── {auth,bookmarks,categories,collections,tags,profile}/
│   │       ├── actions.ts  # Server Actions ("use server") → escritura
│   │       ├── queries.ts  # lecturas ("server-only")
│   │       └── helpers.ts  # lógica pura (es lo que cubren los tests)
├── supabase/
│   ├── config.toml         # config del stack local (CLI)
│   └── migrations/         # esquema SQL versionado
├── graphify-out/           # mapa del proyecto (generado, no versionado)
├── biome.json              # lint + formato
├── vitest.config.ts        # tests
└── CLAUDE.md               # guía para colaboradores (humanos e IA)
```

---

## 🧱 Stack y decisiones

### Next.js 16 (App Router) + TypeScript

El README original mencionaba Next.js 15; al generar el proyecto,
`create-next-app` instala Next.js 16 (estable). Decidimos quedarnos en 16 por
ser un proyecto nuevo y arrancar en lo más reciente. App Router por defecto:
Server Components para lectura de datos, Server Actions/Route Handlers para
mutaciones e integraciones.

### Tailwind v4 (CSS-first)

Tailwind v4 no usa `tailwind.config.ts`: la configuración vive en CSS. Los
tokens del sistema de diseño se definen como variables en `:root` y se exponen a
Tailwind con `@theme` en [`globals.css`](../src/app/globals.css). Así
`DESIGN_SYSTEM.md` y el CSS son una sola fuente de verdad.

### Supabase (PostgreSQL + Auth) vía CLI

Para local usamos la **CLI de Supabase** (`supabase start`) en vez de un
docker-compose propio (ver [DEPLOYMENT.md](./DEPLOYMENT.md) para el porqué).
Tres clientes en `src/lib/supabase/`:
- `server.ts` — `createServerClient` con gestión de cookies. **Es el que usa toda
  la app**: Server Components, Route Handlers y Server Actions.
- `middleware.ts` — refresco de sesión y protección de rutas desde `proxy.ts`.
- `client.ts` — `createBrowserClient`. Hoy **no lo importa nadie**, porque no hay
  acceso a datos desde el cliente (ver `R11` en [`AUDIT.md`](./AUDIT.md)).

### Modelo de datos

```
profiles   (id→auth.users, username, avatar_seed, created_at, updated_at)
categories (id, owner_id→auth.users, name, slug, color, created_at)
bookmarks  (id, owner_id→auth.users, url, title, description, favicon_url,
            screenshot_url, notes, is_favorite, status,
            category_id→categories, search_tsv, created_at, updated_at)
tags       (id, name, created_at)                     # vocabulario global
bookmark_tags       (bookmark_id→bookmarks, tag_id→tags)          # N:M
collections         (id, owner_id→auth.users, name, slug, created_at)
collection_bookmarks (collection_id→collections, bookmark_id→bookmarks)  # N:M
```

Más el bucket de Storage `previews` (`<owner_id>/<bookmark_id>.ext`, lectura
pública, escritura solo del dueño), donde se copian las capturas de Microlink
porque las suyas caducan a las ~18 h.

Definido en `supabase/migrations/` — **nunca se edita una migración ya aplicada**,
se añade otra. Notas de diseño:

- `search_tsv` es una **columna generada** (`to_tsvector('simple', …)`) con
  índice GIN. Se eligió `simple` en vez de un diccionario de idioma porque la
  biblioteca es bilingüe y así funciona la búsqueda por prefijo (`término:*`).
- El trigger `on_auth_user_created` → `handle_new_user()` crea el perfil y las
  5 categorías por defecto de cada cuenta nueva.
- La unicidad se impone **en la base de datos**, no en la aplicación
  (`bookmarks(owner_id, url)`, `categories(owner_id, slug)`,
  `profiles(lower(username))`): comprobar y luego escribir es una condición de
  carrera. Las Server Actions solo traducen el error `23505` a un mensaje.

### Calidad: Biome + Vitest

- **Biome** sustituye a ESLint + Prettier (una sola herramienta → menos
  dependencias). Config en `biome.json`.
- **Vitest** con jsdom y Testing Library para tests de unidad y componentes.
  Convención: el test vive junto al archivo (`x.ts` → `x.test.ts`) y se escribe
  **conforme se desarrolla**, no al final.

### Principio rector: mínimas dependencias

Antes de añadir un paquete se valora si se resuelve con lo existente o con
código propio. shadcn/ui se incorpora **bajo demanda** (solo `cn()` y la
estructura por ahora); los iconos del mockup son SVG inline, sin librería.

---

## 🔌 Integraciones

- **Microlink** (Fase 2): extracción de título, descripción, favicon y preview
  desde un Route Handler (`/api/fetch-meta`), con `MICROLINK_API_KEY` en el
  servidor. La captura de pantalla **solo se pide si la web no trae `og:image`**
  (1,96 s frente a 0,05 s), y la cuota medida es de 25 al día — por eso el
  endpoint necesita autenticación y límite de frecuencia (`C1` en `AUDIT.md`).
- **Vercel**: producción y previsualizaciones, más Analytics y Speed Insights.
- **Graphify**: mapa del proyecto para reducir el consumo de tokens al navegar
  el código. Ver [CLAUDE.md](../CLAUDE.md).

---

## 🎨 Fuente de verdad visual

[`docs/DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) — tokens, tipografía, componentes
y la capa móvil. **Cualquier UI nueva debe respetarlo.**

> ⚠️ **`mockup.html` no existe.** Se cita como segunda fuente de verdad en varios
> documentos y en la skill `/atenea-design-check`, pero el fichero no está en el
> árbol de trabajo ni en ningún commit del historial. En la práctica
> `DESIGN_SYSTEM.md` es la única fuente visual. Está pendiente decidir si se crea
> la maqueta o se retiran las referencias (`Q7` en [`AUDIT.md`](./AUDIT.md)).
