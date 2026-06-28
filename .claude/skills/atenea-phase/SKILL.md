---
name: atenea-phase
description: Arranca y guía el trabajo de una fase del ROADMAP de ATENEA siguiendo las convenciones del proyecto (Graphify-first, tests conforme se desarrolla, sistema de diseño, CHANGELOG). Úsala al empezar cualquier fase (0–8) o cuando el usuario diga "empezamos la Fase N".
---

# /atenea-phase

Prepara y conduce el desarrollo de una fase del [ROADMAP](../../docs/ROADMAP.md)
de ATENEA respetando las convenciones del proyecto.

## Uso

```
/atenea-phase <N>      # arranca la Fase N
/atenea-phase          # detecta la siguiente fase no completada
```

## Qué hace al invocarse

1. **Contexto barato primero.** Si existe `graphify-out/`, consulta el grafo
   (`graphify query "…"`) antes de abrir archivos completos. Lee la sección de
   la fase en `docs/ROADMAP.md`.
2. **Confirma el alcance.** Resume las tareas (checkboxes) de la fase y el
   entregable esperado. Señala dependencias con fases previas.
3. **Respeta la fuente de verdad visual.** Para cualquier UI, aplica
   `docs/DESIGN_SYSTEM.md` (tokens de `globals.css`, Inter/JetBrains Mono) y el
   `mockup.html`. No hardcodees colores.
4. **Mínimas dependencias.** Antes de añadir un paquete, justifícalo; prefiere
   código propio o lo ya instalado. shadcn/ui se añade componente a componente.
5. **Tests conforme desarrollas.** Cada archivo nuevo con lógica lleva su
   `*.test.ts(x)` (Vitest). No dejes los tests para el final.
6. **Datos.** Cambios de esquema = nueva migración en `supabase/migrations/`
   (`npx supabase migration new`). Nunca edites migraciones ya aplicadas.
7. **Cierre de fase.** Marca las tareas completadas en el ROADMAP, añade una
   entrada a `docs/CHANGELOG.md` (solo lo no trivial) y verifica que pasan
   `npm run lint`, `npm run typecheck`, `npm test` y `npm run build`.
8. **No commits automáticos.** Sugiere el mensaje de commit; el mantenedor lo
   ejecuta.

## Recordatorios

- Capacitor / móvil: NO en esta etapa.
- Si una tarea de la fase choca con una convención o se puede mejorar, dilo
  antes de implementarla.
