# 📓 CHANGELOG

Bitácora de **iteraciones no triviales** de ATENEA. No registra cada commit, solo
cambios con peso (nuevas fases, decisiones de arquitectura, cambios de stack).

El formato sigue, de forma laxa, [Keep a Changelog](https://keepachangelog.com/).
Las versiones se alinearán con los hitos del [ROADMAP](./ROADMAP.md).

---

## [Sin publicar]

### Landing page de marketing (GSAP) — 2026-06-29

- **Nueva ruta `/`**: landing pública de marketing animada con **GSAP** +
  ScrollTrigger (hero con revelado carácter a carácter y typing, scroll
  horizontal pinneado en "cómo funciona", parallax en showcase, contadores,
  tilt 3D en features, botón magnético y cursor-glow). Toda animación respeta
  `prefers-reduced-motion` vía `gsap.matchMedia()`.
- La biblioteca (sidebar + main) se movió a **`/app`** (futura ruta protegida
  por Auth). Componentes en `src/components/landing/`.
- Nuevas dependencias: `gsap` y `@gsap/react` (justificadas por petición
  explícita; GSAP es gratuito y estándar para animación). Registro central de
  plugins en `src/lib/gsap.ts`.

### Infraestructura inicial — 2026-06-29

Montaje de los cimientos del proyecto antes de la Fase 0.

- **Proyecto Next.js 16** (App Router + TypeScript + Tailwind v4) generado con
  `create-next-app`. Se documentó como Next.js 15 en el README original; se
  actualizó a 16 al ser la versión estable actual (decisión registrada).
- **Sistema de diseño aplicado**: tokens de `DESIGN_SYSTEM.md` mapeados a
  variables CSS y expuestos a Tailwind v4 vía `@theme` en `globals.css`.
  Fuentes Inter + JetBrains Mono cargadas con `next/font`.
- **Tooling de calidad**: Biome (lint + formato en una sola herramienta) y
  Vitest (con jsdom + Testing Library) configurados. Convención: tests junto al
  código, escritos conforme se desarrolla.
- **Supabase local vía CLI** (`supabase init`), en lugar de un docker-compose
  escrito a mano (la CLI gestiona su propio stack). Esquema inicial
  (`categories`, `bookmarks`, `tags`, `bookmark_tags`) como migración versionada.
- **`npm run up`**: script `scripts/up.sh` que reinicia el stack local de
  Supabase y arranca el servidor de desarrollo.
- **Variables de entorno**: `.env.example` (publicable) y `.env.local`
  (ignorado) con los defaults locales de Supabase.
- **CI/CD**: workflows de GitHub Actions para lint+test, auditoría de seguridad
  y sincronización de `docs/` con la Wiki.
- **Graphify** integrado como mapa del proyecto para reducir consumo de tokens.
- **`CLAUDE.md`** del proyecto con convenciones para cualquier colaborador
  (humano o IA).
- **Skills del proyecto** (`.claude/skills/`): `atenea-phase` (guía de fases del
  ROADMAP) y `atenea-design-check` (auditoría del sistema de diseño).
- **Layout base** (Fase 0): sidebar + área principal fieles al mockup, con la
  marca ATENEA.

---

> Cada vez que cerremos una fase del ROADMAP, añade aquí una entrada con lo
> esencial: qué se construyó, qué decisiones se tomaron y qué quedó pendiente.
