# 🎨 Sistema de Diseño — ATENEA

Este documento define la identidad visual de ATENEA. Sirve como referencia única para mantener la coherencia en toda la interfaz. La estética está inspirada en plataformas técnicas como HackTheBox: fondo azul oscuro, acento verde neón y tipografía monoespaciada para los datos.

---

## 🌑 Filosofía

ATENEA es **oscura, técnica y precisa**. Transmite la sensación de una herramienta de poder — un "panel de control" para tu colección de webs. El diseño prioriza la legibilidad de datos densos (muchas webs en pantalla) sin resultar abrumador, con acentos de color que guían la vista hacia lo importante.

**Principios:**
1. **El contenido manda** — las previews y los datos son los protagonistas; la interfaz se aparta.
2. **Densidad cómoda** — mostrar mucha información sin agobiar.
3. **Acento con propósito** — el verde neón se reserva para acciones y estados, nunca decorativo.
4. **Consistencia monoespaciada** — URLs, etiquetas y metadatos siempre en fuente mono.

---

## 🎨 Paleta de color

### Fondos

| Token | Hex | Uso |
|---|---|---|
| `--bg` | `#111927` | Fondo general de la aplicación |
| `--bg-2` | `#1a2332` | Fondo base HackTheBox, paneles de fondo |
| `--panel` | `#1f2b3e` | Tarjetas y paneles principales |
| `--panel-2` | `#27374f` | Elementos elevados, hover de paneles |

### Líneas y bordes

| Token | Hex | Uso |
|---|---|---|
| `--line` | `#2f3f59` | Bordes y separadores |
| `--line-soft` | `#27374f` | Separadores sutiles internos |

### Texto

| Token | Hex | Uso |
|---|---|---|
| `--txt` | `#a4b1cd` | Texto principal |
| `--txt-dim` | `#768aab` | Texto secundario, descripciones |
| `--txt-mute` | `#566a8a` | Texto terciario, metadatos, placeholders |
| `#eaf2fb` | `#eaf2fb` | Títulos y texto destacado (casi blanco) |

### Acentos

| Token | Hex | Uso |
|---|---|---|
| `--neon` | `#9fef00` | **Color principal de marca.** Botones primarios, estados activos, acento |
| `--neon-dim` | `#6fae00` | Bordes neón, hover de elementos neón |
| `--cyan` | `#2ee6d6` | URLs, etiquetas, acento secundario |
| `--blue` | `#3b82f6` | Categoría "Desarrollo", enlaces |
| `--amber` | `#ffb13b` | Avisos, categoría "Recursos" |
| `--rose` | `#ff5d6c` | Errores, eliminar, estado "DOWN" |
| `--violet` | `#a78bfa` | Categoría "IA", acento alternativo |

### Glow

| Token | Valor | Uso |
|---|---|---|
| `--neon-glow` | `rgba(159,239,0,.14)` | Resplandor en hover de tarjetas y botones |

```css
:root {
  --bg:        #111927;
  --bg-2:      #1a2332;
  --panel:     #1f2b3e;
  --panel-2:   #27374f;
  --line:      #2f3f59;
  --line-soft: #27374f;
  --txt:       #a4b1cd;
  --txt-dim:   #768aab;
  --txt-mute:  #566a8a;
  --neon:      #9fef00;
  --neon-dim:  #6fae00;
  --cyan:      #2ee6d6;
  --blue:      #3b82f6;
  --amber:     #ffb13b;
  --rose:      #ff5d6c;
  --violet:    #a78bfa;
  --neon-glow: rgba(159,239,0,.14);
  --radius:    10px;
}
```

---

## 🔠 Tipografía

ATENEA usa dos familias con roles bien diferenciados:

| Familia | Uso | Importación |
|---|---|---|
| **Inter** | Texto de interfaz, títulos de tarjetas, párrafos | `400, 500, 600, 700` |
| **JetBrains Mono** | URLs, etiquetas, metadatos, números, titulares de sección, terminal | `400, 500, 700` |

```css
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Inter:wght@400;500;600;700&display=swap');
```

**Regla de oro:** todo lo que sea un *dato* (una URL, una etiqueta, un contador, una fecha) va en **JetBrains Mono**. Todo lo que sea *contenido legible* (descripciones, títulos) va en **Inter**.

### Escala tipográfica

| Elemento | Tamaño | Peso | Familia |
|---|---|---|---|
| Título de página (`h1`) | 24px | 700 | JetBrains Mono |
| Título de tarjeta | 15px | 600 | Inter |
| Texto de cuerpo | 13px | 400 | Inter |
| URL | 11.5px | 400 | JetBrains Mono |
| Etiquetas / metadatos | 10.5–11px | 400–500 | JetBrains Mono |
| Cabeceras de sección | 10.5px | 700 (mayúsculas, `letter-spacing: .16em`) | JetBrains Mono |

---

## 📐 Espaciado y geometría

- **Radio de borde principal:** `10px` (`--radius`) para tarjetas, modales e inputs.
- **Radio secundario:** `6–8px` para elementos pequeños (chips, botones de icono).
- **Padding de tarjeta:** `15px 16px 16px`.
- **Gap del grid:** `18px` en vista tarjetas.
- **Separación de secciones en sidebar:** `18px`.

---

## 🧩 Componentes clave

### Tarjeta (Card)

- Fondo con gradiente sutil: `linear-gradient(180deg, var(--panel), var(--bg-2))`.
- Borde `1px solid var(--line)`.
- **Hover:** elevación `translateY(-3px)`, borde verde `rgba(159,239,0,.35)` y glow.
- Preview superior de 148px con overlay degradado inferior.
- Tag de categoría flotante (arriba izquierda) y badge de estado LIVE (arriba derecha).

### Botón primario

- Fondo `--neon`, texto `#111927`, peso 700.
- Glow permanente: `box-shadow: 0 0 24px var(--neon-glow)`.
- **Hover:** fondo `#b4ff1a`, glow más intenso.

### Botón secundario / ghost

- Fondo transparente, borde `--line`, texto `--txt-dim`.
- **Hover:** borde y texto se aclaran.

### Input / Buscador

- Fondo `--panel`, borde `--line`, texto en **JetBrains Mono**.
- Prefijo de terminal opcional (`~/find $`) en `--neon`.
- **Focus:** borde `--neon-dim` + halo `0 0 0 3px var(--neon-glow)`.

### Etiqueta (Tag / Chip)

- Fuente mono, prefijo `#`.
- Inactiva: fondo `--panel`, texto `--txt-dim`.
- Activa: fondo `rgba(46,230,214,.12)`, texto y borde `--cyan`.

### Badge de estado

| Estado | Color | Significado |
|---|---|---|
| `LIVE` | `--neon` | La web responde correctamente |
| `DOWN` | `--rose` | El enlace está caído |
| `MOVED` | `--amber` | Redirección detectada |

Con punto/anillo luminoso a la izquierda (`box-shadow: 0 0 6px`).

---

## 🎯 Colores de categoría (sugeridos)

Cada categoría tiene un color identificador (swatch). Paleta recomendada:

| Categoría | Color |
|---|---|
| Herramientas IA | `--violet` `#a78bfa` |
| Diseño & UI | `--cyan` `#2ee6d6` |
| Desarrollo | `--blue` `#3b82f6` |
| Seguridad | `--rose` `#ff5d6c` |
| Recursos | `--amber` `#ffb13b` |
| (Todas) | `--neon` `#9fef00` |

El usuario puede elegir cualquier color al crear categorías personalizadas.

---

## ✨ Movimiento

- **Transiciones:** `.14s–.18s` para hovers e interacciones.
- **Aparición de modales:** `translateY(14px)` + fade en `.2s`.
- **Spinner de carga:** rotación continua `.7s linear`.
- **Pulso de estado:** parpadeo suave `1.6s` para indicadores en vivo.
- ♿ Respetar siempre `@media (prefers-reduced-motion: reduce)` desactivando animaciones.

---

## 📱 Capa móvil

La identidad visual **no cambia** entre móvil y escritorio: mismos tokens, mismo
verde neón, misma tipografía. Lo que cambia es la **navegación**, siguiendo
patrones de app nativa (el referente es Revolut) para que todo quede al alcance
del pulgar.

**Breakpoint único: `md` (768px).** Por debajo, móvil; por encima, escritorio.
Evitamos multiplicar breakpoints: dos layouts bien resueltos valen más que cinco
a medias.

| Elemento | < 768px | ≥ 768px |
|---|---|---|
| Sidebar | Hoja inferior «Filtros», detenida **encima** de la tab bar | Columna fija de 250px |
| Navegación principal | Tab bar inferior fija, siempre visible | Sidebar |
| Acción «Añadir web» | Botón circular neón en el centro de la tab bar | Botón en la topbar |
| Marca y pie de cuenta | Ocultos (viven en la pestaña Perfil) | Visibles en la sidebar |
| Modales | *Bottom sheet* (pegado abajo, ancho completo, esquinas superiores redondeadas) | Modal centrado |
| Rejilla de cards | 1 columna | `auto-fill` desde 320px |
| Padding del contenido | 16px | 30px |

**La tab bar solo lleva destinos globales**: Biblioteca · Favoritos · **+** ·
Perfil · Ajustes. Nada contextual. Filtrar por categoría, lista o etiqueta es una
acción *de la biblioteca*, así que su disparador vive en esa pantalla (junto al
buscador) y no en la barra de navegación.

**La tab bar nunca se tapa.** Un panel que oculta la navegación al abrirse deja
al usuario sin salida y convierte la pestaña activa en un sinsentido. La hoja de
filtros se detiene en `bottom-[calc(56px+env(safe-area-inset-bottom))]` y la tab
bar va por encima (`z-50` frente a `z-40`).

**Perfil y Ajustes son cosas distintas.** Perfil responde «qué tengo» (cifras,
rankings, actividad); Ajustes, «cómo se comporta la app» (tema, datos, sesión).
Mezclarlos hace que ninguna de las dos pantallas tenga un propósito claro.

**Toda pantalla de `/app` usa el mismo armazón.** Perfil incluida: nada de
pantallas emergentes con «← volver» propio. Si se navega con la tab bar, se
vuelve con la tab bar.

Reglas de la capa móvil:

- **Una sola instancia de cada componente.** La sidebar se reposiciona con CSS,
  no se renderiza dos veces: duplicar el DOM traería ids y formularios repetidos.
- **`dvh` en vez de `vh`** en modales: la barra de direcciones del navegador
  móvil cambia la altura del viewport y `vh` deja el contenido cortado.
- **Targets táctiles de 44px** como mínimo (Apple HIG). Los controles que en
  escritorio son más compactos usan `min-h-[44px] md:min-h-0`.
- **`text-[16px]` en los inputs de móvil**: por debajo de 16px, iOS Safari hace
  zoom automático al enfocar el campo.
- **Área segura**: la tab bar añade `pb-[env(safe-area-inset-bottom)]` para no
  quedar bajo la barra de gestos del iPhone.
- **`visibility` para ocultar el drawer**, no solo `transform`: un panel movido
  fuera de pantalla sigue siendo enfocable con el tabulador.

---

## ♿ Accesibilidad

- Contraste mínimo AA entre texto y fondo (el texto `--txt` sobre `--bg` cumple).
- No depender solo del color: los estados llevan texto (LIVE/DOWN) además de color.
- Foco visible en todos los elementos interactivos.
- Targets táctiles de al menos 44px en móvil (ver «Capa móvil»).
- Soporte de `prefers-reduced-motion`.

---

<div align="center">

**Sistema de diseño de ATENEA** · Mantén la coherencia, respeta los tokens.

</div>