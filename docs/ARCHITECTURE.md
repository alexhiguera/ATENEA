# 🏗️ ARCHITECTURE

Estructura del proyecto y decisiones técnicas de ATENEA. Documento vivo: se
actualiza conforme avanzan las fases del [ROADMAP](./ROADMAP.md).

---

## 🧭 Visión general

ATENEA es una app web (Next.js App Router) con Supabase como backend
(PostgreSQL + Auth). El frontend renderiza desde Server Components y consume
datos vía el cliente de Supabase; la extracción de metadatos de URLs se hace en
Route Handlers que llaman a Microlink (Fase 2).

```
Usuario ──▶ Next.js (App Router)
                │
                ├─ / ......... landing pública de marketing (GSAP, estática)
                ├─ /app ...... biblioteca (futura ruta protegida por Auth)
                │
                ├─ Server Components ──▶ Supabase (server client) ──▶ Postgres
                ├─ Client Components ──▶ Supabase (browser client)
                └─ Route Handlers ─────▶ Microlink (metadatos) + Supabase
```

> **Multiusuario (planificado, Fase 6).** Cada usuario tendrá su propia
> biblioteca: las tablas llevarán `owner_id → auth.users` y se aplicará **RLS**
> para aislar los datos por cuenta. `/app` quedará tras login (middleware). No
> se implementa todavía para no bloquear el desarrollo sin Auth.

---

## 📁 Estructura de carpetas

```
atenea/
├── .github/workflows/      # CI, seguridad, sync de la wiki
├── docs/                   # TODA la documentación (markdown en MAYÚSCULAS)
│   ├── CHANGELOG.md
│   ├── DEPLOYMENT.md
│   ├── ARCHITECTURE.md
│   ├── ROADMAP.md
│   └── DESIGN_SYSTEM.md
├── scripts/
│   └── up.sh               # `npm run up`: reinicia Supabase local + dev
├── public/                 # estáticos
├── src/
│   ├── app/                # rutas (App Router)
│   │   ├── layout.tsx      # fuentes (Inter + JetBrains Mono) + <html>
│   │   ├── page.tsx        # / → landing pública de marketing (GSAP)
│   │   ├── app/page.tsx    # /app → biblioteca (futura ruta protegida)
│   │   ├── globals.css     # tokens del sistema de diseño (@theme)
│   │   └── api/            # Route Handlers (fetch-meta, etc.)
│   ├── components/
│   │   ├── ui/             # primitivas (shadcn/ui) — se añaden bajo demanda
│   │   ├── layout/         # Sidebar, Topbar, … (la app)
│   │   └── landing/        # secciones animadas de la landing (GSAP)
│   ├── lib/
│   │   ├── utils.ts        # cn() (clsx + tailwind-merge)
│   │   ├── gsap.ts         # registro central de GSAP + ScrollTrigger
│   │   └── supabase/       # clientes de Supabase
│   │       ├── client.ts   # browser ("use client")
│   │       └── server.ts   # server (Server Components / actions)
│   └── types/              # tipos compartidos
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
Dos clientes en `src/lib/supabase/`:
- `client.ts` — `createBrowserClient` para componentes de cliente.
- `server.ts` — `createServerClient` con gestión de cookies para Server
  Components, Route Handlers y Server Actions.

### Modelo de datos (inicial)

```
categories (id, name, slug, color, created_at)
bookmarks  (id, url, title, description, favicon_url, screenshot_url,
            notes, is_favorite, status, category_id→categories, created_at, updated_at)
tags       (id, name, created_at)
bookmark_tags (bookmark_id→bookmarks, tag_id→tags)   # N:M
```

Definido en `supabase/migrations/`. RLS y asociación por usuario se añaden en
fases posteriores (Fase 1 / Fase 6) mediante nuevas migraciones.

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
  desde un Route Handler (`/api/fetch-meta`). Plan gratuito sin clave.
- **Graphify**: mapa del proyecto para reducir el consumo de tokens al navegar
  el código. Ver [CLAUDE.md](../CLAUDE.md).

---

## 🎨 Fuente de verdad visual

El aspecto e interacción objetivo están definidos por:
- [`docs/DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md) — tokens y componentes.
- [`mockup.html`](../mockup.html) — maqueta funcional (vista tarjetas, vista
  lista, modal de añadir, búsqueda y filtros).

Cualquier UI nueva debe respetar ambos.
