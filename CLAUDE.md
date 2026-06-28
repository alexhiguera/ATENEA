# CLAUDE.md — Guía del proyecto ATENEA

Esta guía es para **cualquier persona o instancia de Claude** que trabaje en
ATENEA. Su objetivo: que todo el mundo mantenga **la misma estructura y
convenciones**. Léela antes de tocar nada.

---

## 1. Visión y propósito

**ATENEA** es una biblioteca personal de webs y herramientas, de código abierto.
Pegas una URL y la app extrae automáticamente título, descripción, favicon y
preview; el usuario la categoriza, la etiqueta y la encuentra al instante.
Pensada para **cualquiera**, no solo programadores: "tu segunda memoria para
internet".

Fuentes de verdad del producto:
- [`README.md`](./README.md) — qué es y qué hace.
- [`docs/ROADMAP.md`](./docs/ROADMAP.md) — fases de desarrollo (orden de trabajo).
- [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md) — identidad visual y tokens.
- [`mockup.html`](./mockup.html) — maqueta funcional del diseño objetivo.

---

## 2. ⚡ Prioriza Graphify antes que leer archivos

**Para entender el proyecto, consulta primero el grafo de Graphify** y solo abre
los archivos completos cuando necesites profundizar. Esto reduce drásticamente
el consumo de tokens conforme el proyecto crece.

```bash
graphify query "¿cómo se guarda un bookmark?"   # contexto amplio
graphify path "Sidebar" "Supabase"               # camino entre conceptos
graphify explain "fetch-meta"                    # explicación de un nodo
```

El grafo vive en `graphify-out/` (no versionado) y se actualiza solo tras cada
commit (git hook `post-commit`). Ver [`docs/GRAPHIFY.md`](./docs/GRAPHIFY.md).

---

## 3. Stack técnico

- **Next.js 16** (App Router) + **TypeScript**
- **Supabase** (PostgreSQL + Auth) — local vía **Supabase CLI**
- **Tailwind CSS v4** (CSS-first, sin `tailwind.config`) + **shadcn/ui** (bajo demanda)
- **Microlink** — extracción de metadatos (Fase 2)
- **Vitest** (tests) + **Biome** (lint y formato)

> El README/diseño original mencionaba Next.js 15; el proyecto usa **16**
> (versión estable al generarlo). Decisión registrada en
> [`docs/CHANGELOG.md`](./docs/CHANGELOG.md).

---

## 4. 🎯 Principio rector: mínimas dependencias

Gestiona el proyecto con **el menor número de dependencias posible**. Antes de
añadir un paquete, valora si se puede resolver con lo que ya hay o con código
propio sencillo, y **justifícalo**. Ejemplos aplicados:
- **Biome** en vez de ESLint + Prettier (una sola herramienta).
- **shadcn/ui** se añade componente a componente, no de golpe; los iconos son
  SVG inline (como en el mockup), sin librería de iconos.
- Fuentes vía `next/font` (integrado), sin dependencias extra.

---

## 5. 📁 Estructura de carpetas

Ver [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) para el detalle. Resumen:

```
src/app/          rutas (App Router), layout, globals.css (tokens), api/
src/components/   ui/ (shadcn) · layout/ (Sidebar, Topbar…)
src/lib/          utils.ts (cn) · supabase/ (client.ts, server.ts)
src/types/        tipos compartidos
supabase/         config.toml · migrations/ (SQL versionado)
docs/             TODA la documentación (markdown en MAYÚSCULAS)
scripts/          up.sh (npm run up)
.github/workflows ci · security · wiki-sync
.githooks/        post-commit (actualiza Graphify)
```

---

## 6. 📖 Documentación

- **Toda** la documentación va en `docs/`, en archivos markdown con **nombre en
  MAYÚSCULAS** (`CHANGELOG.md`, `DEPLOYMENT.md`, `ARCHITECTURE.md`, …).
- Mantén [`docs/CHANGELOG.md`](./docs/CHANGELOG.md) al día con las **iteraciones
  no triviales** (no cada commit: solo cambios con peso, como cerrar una fase o
  una decisión de arquitectura).
- `docs/` se sincroniza con la Wiki de GitHub automáticamente (workflow
  `wiki-sync`).

---

## 7. 🔢 Flujo de trabajo por fases (ROADMAP)

Trabajamos **fase a fase** según [`docs/ROADMAP.md`](./docs/ROADMAP.md). Cada
fase es una sesión completa que deja la app funcional y desplegable. Marca las
tareas (checkboxes) conforme las completes y añade una entrada al CHANGELOG al
cerrar la fase.

---

## 8. ✅ Testing y calidad

- **Escribe tests conforme desarrollas**, no al final.
- El test vive **junto al archivo**: `x.ts` → `x.test.ts`.
- **Vitest** (jsdom + Testing Library) para unidad y componentes.
- **Biome** para lint y formato.

```bash
npm test          # tests (una pasada)
npm run test:watch
npm run lint      # Biome check
npm run lint:fix  # Biome con autofix
npm run format    # formatear
npm run typecheck # tsc --noEmit
```

---

## 9. 🎨 Fuente de verdad visual

Respeta **siempre** [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md) (tokens,
tipografía, componentes) y [`mockup.html`](./mockup.html) (aspecto e interacción
objetivo). Reglas clave:
- Estética HackTheBox: fondo azul oscuro, acento verde neón `#9fef00`.
- **Inter** para contenido legible; **JetBrains Mono** para *datos* (URLs,
  etiquetas, metadatos, números, cabeceras de sección).
- Los colores **solo** desde los tokens de `globals.css` (no hardcodees hex en
  componentes).
- Respeta `prefers-reduced-motion` y el contraste AA.

---

## 10. 🔧 Comandos clave

```bash
npm run up        # reinicia Supabase local (CLI) + arranca Next.js dev
npm run dev       # solo Next.js
npm run build     # build de producción
npm test          # tests
npm run lint      # lint (Biome)
npm run format    # formato (Biome)
npm run graph     # regenerar mapa de Graphify
```

Ver [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) para local y producción.

---

## 11. 🚫 Reglas de trabajo

- **No hagas commits ni push automáticamente.** Sugiere mensajes de commit; el
  mantenedor los ejecuta manualmente.
- **Capacitor / app móvil: NO por ahora.** Previsto para el futuro; no tomes
  decisiones que lo bloqueen, pero no lo implementes.
- Si una directriz entra en conflicto o se puede mejorar, **dilo antes de
  implementarlo**.
- Mantén el CHANGELOG y esta guía al día cuando cambien convenciones o stack.

---

## 12. 🧩 Skills del proyecto

En `.claude/skills/` (versionadas con el repo):

- **`/atenea-phase`** — arranca y guía una fase del ROADMAP siguiendo las
  convenciones (Graphify-first, diseño, tests, CHANGELOG, cierre de fase).
- **`/atenea-design-check`** — audita que un componente respeta
  `DESIGN_SYSTEM.md` y el mockup (tokens, tipografías, estados, a11y).

Skills externas útiles ya disponibles: **`/graphify`** (mapa del proyecto),
**`/theme-engine`** (motor de temas), familia **`gsd-*`** (planificación) y
**`vercel:*`** (deploy/Next.js).
