# 🚀 DEPLOYMENT

Cómo arrancar ATENEA en local y cómo desplegar la app y la base de datos en
producción.

---

## 🧰 Requisitos

- **Node.js 20+** (probado con 22) y **npm 10+**.
- **Docker** (Docker Desktop o equivalente) corriendo, para el Supabase local.
- Una cuenta en [Supabase](https://supabase.com) y otra en [Vercel](https://vercel.com)
  para producción.

---

## 💻 Desarrollo local

### Arranque rápido

```bash
npm install          # instala dependencias
cp .env.example .env.local   # ya viene con los defaults locales de Supabase
npm run up           # reinicia Supabase local + arranca Next.js
```

Abre [http://localhost:3000](http://localhost:3000).

### ¿Qué hace `npm run up`?

`scripts/up.sh`, en orden:

1. Comprueba que Docker está instalado y corriendo.
2. `supabase stop --no-backup` — elimina los contenedores **de este proyecto**
   (no toca otros contenedores del sistema).
3. `supabase start` — levanta Postgres + Auth + Storage + Studio + API.
4. `npm run dev` — arranca el servidor de desarrollo de Next.js.

> **Nota de arquitectura.** Aunque el encargo inicial pedía un
> `docker-compose.yml` escrito a mano, usamos la **CLI oficial de Supabase**,
> que es la vía recomendada para desarrollo local. La CLI orquesta su propio
> Docker Compose internamente y elige automáticamente entre `docker compose`
> (v2) y `docker-compose` (v1) según tu sistema. Por eso no mantenemos un
> compose propio: sería duplicar y desincronizar lo que la CLI ya hace.

### Comandos útiles de Supabase

```bash
npx supabase status     # URLs y claves del stack local
npx supabase stop       # parar el stack
npx supabase db reset   # recrear la BD aplicando todas las migraciones + seed
```

### Migraciones de base de datos

Las migraciones viven en `supabase/migrations/` como SQL versionado.

```bash
# crear una nueva migración vacía
npx supabase migration new <nombre>

# aplicar migraciones a la BD local
npx supabase db reset           # recrea desde cero (destructivo, local)

# generar una migración a partir de cambios hechos en Studio
npx supabase db diff -f <nombre>
```

---

## ☁️ Producción

### Base de datos (Supabase Cloud)

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. Enlaza el proyecto local con el remoto:
   ```bash
   npx supabase link --project-ref <project-ref>
   ```
3. Aplica las migraciones al remoto:
   ```bash
   npx supabase db push
   ```
4. En **Project Settings → API** copia `URL` y `anon key`.

### App (Vercel)

1. Importa el repositorio en [vercel.com/new](https://vercel.com/new).
2. Framework preset: **Next.js** (autodetectado).
3. Configura las variables de entorno (Project Settings → Environment Variables):

   | Variable | Valor |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon key |
   | `SUPABASE_SERVICE_ROLE_KEY` | service role key (solo servidor) |

4. Deploy. Cada push a `main` genera un deploy de producción; cada PR, un
   preview.

> ⚠️ **Nunca** expongas `SUPABASE_SERVICE_ROLE_KEY` en variables con prefijo
> `NEXT_PUBLIC_`: saltaría al cliente.

---

## 🔁 CI/CD

GitHub Actions (`.github/workflows/`):

- **`ci.yml`** — Biome (lint) + Vitest (tests) + `tsc` en cada push/PR.
- **`security.yml`** — `npm audit` para detectar vulnerabilidades.
- **`wiki-sync.yml`** — replica `docs/` en la Wiki del repo al hacer push a
  `main`.
