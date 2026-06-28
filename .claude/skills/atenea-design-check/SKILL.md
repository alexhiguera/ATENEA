---
name: atenea-design-check
description: Revisa que un componente o vista de ATENEA respeta el sistema de diseño (DESIGN_SYSTEM.md) y el mockup.html — tokens en vez de hex hardcodeados, tipografías correctas (Inter para contenido, JetBrains Mono para datos), estados hover/focus, accesibilidad. Úsala tras crear o modificar UI.
---

# /atenea-design-check

Audita UI de ATENEA contra la fuente de verdad visual:
[`docs/DESIGN_SYSTEM.md`](../../docs/DESIGN_SYSTEM.md) y
[`mockup.html`](../../mockup.html).

## Uso

```
/atenea-design-check <ruta-o-componente>   # audita un archivo/vista concreto
/atenea-design-check                        # audita los componentes cambiados (git diff)
```

## Checklist que aplica

**Color**
- [ ] Sin hex hardcodeados: usar tokens (`bg-bg`, `text-neon`, `border-line`,
      `text-cyan`…) definidos en `globals.css`.
- [ ] El verde neón (`--neon`) solo en acciones/estados, nunca decorativo.

**Tipografía**
- [ ] Contenido legible (títulos, párrafos) en **Inter** (`font-sans`).
- [ ] Datos (URLs, etiquetas, metadatos, números, cabeceras de sección) en
      **JetBrains Mono** (`font-mono`).
- [ ] Escala respetada (h1 24px mono, título tarjeta 15px Inter, url 11.5px
      mono, etc.).

**Geometría y movimiento**
- [ ] Radios: 10px (`rounded-card`) en tarjetas/inputs/modales; 6–8px en chips.
- [ ] Transiciones .14–.18s en hovers; glow neón donde corresponde.
- [ ] Aparición de modales: `translateY(14px)` + fade.

**Estados**
- [ ] Hover, focus visible (`focus:shadow-[0_0_0_3px_var(--neon-glow)]`) y
      activo definidos.
- [ ] Badges de estado (LIVE/DOWN/MOVED) llevan texto además de color.

**Accesibilidad**
- [ ] Contraste AA, targets táctiles ≥40px en móvil.
- [ ] No depender solo del color.
- [ ] Respeta `prefers-reduced-motion` (ya global en `globals.css`).

## Salida

Lista los incumplimientos con su ubicación (`archivo:línea`) y el arreglo
concreto (token o clase a usar). Si todo cumple, dilo claramente.
