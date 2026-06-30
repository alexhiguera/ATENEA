# 🤝 Contribuir a ATENEA

¡Gracias por tu interés en ATENEA! Este proyecto es una biblioteca personal de
webs y herramientas, de código abierto. Toda contribución —código, diseño,
documentación o ideas— es bienvenida.

> Antes de nada, lee [`CLAUDE.md`](../CLAUDE.md): resume la visión, el stack y
> las convenciones del proyecto. Es la guía para cualquier colaborador (humano o
> IA) y manda sobre lo que se escriba aquí.

---

## 1. Filosofía

- **Mínimas dependencias.** Antes de añadir un paquete, valora si se resuelve con
  lo que ya hay o con código propio sencillo, y justifícalo en el PR.
- **El diseño es fuente de verdad.** Respeta [`docs/DESIGN_SYSTEM.md`](./DESIGN_SYSTEM.md)
  y [`mockup.html`](../mockup.html): usa los tokens de `globals.css` (nada de
  hex sueltos), Inter para texto y JetBrains Mono para datos.
- **Trabajo por fases.** El desarrollo sigue [`docs/ROADMAP.md`](./ROADMAP.md).
  Cada fase deja la app funcional y desplegable.
- **Accesibilidad.** Respeta el contraste AA y `prefers-reduced-motion`.

## 2. Puesta en marcha

Requisitos: **Node.js 20+**, **Docker** (para Supabase local) y la **Supabase CLI**.

```bash
git clone https://github.com/TU_USUARIO/atenea.git
cd atenea
npm install
cp .env.example .env.local   # rellena con los valores de `npx supabase status`
npm run up                   # levanta Supabase local + el servidor de desarrollo
```

## 3. Antes de abrir un PR

Asegúrate de que todo pasa en verde:

```bash
npm run lint        # Biome (lint + formato)
npm run typecheck   # tsc --noEmit
npm test            # Vitest
npm run build       # build de producción
```

- **Escribe tests conforme desarrollas** (Vitest), junto al archivo: `x.ts` → `x.test.ts`.
- **No hagas commits ni push de cambios no relacionados.** Un PR, un tema.
- Si tocas el esquema, **añade una migración nueva** en `supabase/migrations/`
  (nunca edites una ya aplicada).

## 4. Estilo de commits

Usa mensajes claros, en imperativo y con prefijo de tipo:

```
feat: añade filtrado por colección
fix: corrige el escape de notas en Markdown
docs: actualiza el README de despliegue
```

Si una iteración no es trivial (cierra una fase, decide arquitectura), añade una
entrada a [`docs/CHANGELOG.md`](./CHANGELOG.md).

## 5. Flujo de Pull Request

1. Crea una rama desde `main`: `git checkout -b feat/mi-mejora`.
2. Haz tus cambios con sus tests.
3. Verifica que pasan lint, typecheck, test y build.
4. Abre el PR rellenando la plantilla. Enlaza el issue relacionado si lo hay.

## 6. Reportar bugs o proponer ideas

Usa las **plantillas de issues** (informe de error / propuesta de mejora). Cuanta
más información (pasos, capturas, contexto), mejor.

---

¿Dudas? Abre un issue de tipo *pregunta* y lo vemos. ¡Gracias por contribuir! 💚
