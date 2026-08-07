# 📓 CHANGELOG

Bitácora de **iteraciones no triviales** de ATENEA. No registra cada commit, solo
cambios con peso (nuevas fases, decisiones de arquitectura, cambios de stack).

El formato sigue, de forma laxa, [Keep a Changelog](https://keepachangelog.com/).
Las versiones se alinearán con los hitos del [ROADMAP](./ROADMAP.md).

---

## [Sin publicar]

### Revisión integral y rumbo hacia el móvil — 2026-08-07

Cerradas las Fases 0–8 y con la app en producción, tocaba mirar el proyecto
entero en vez de la siguiente fase. El resultado es [`AUDIT.md`](./AUDIT.md) y
cinco fases nuevas en el [ROADMAP](./ROADMAP.md).

- **Decisión de arquitectura: el futuro cliente nativo hablará directo con
  Supabase contra RLS**, con `supabase-js` + PKCE. Ni API REST propia ni BFF.
  El motivo es que RLS ya es la frontera de autorización real —los Server
  Actions apenas comprueban permisos por su cuenta porque la base de datos ya lo
  hace—, así que un cliente nativo con el JWT del usuario obtiene las mismas
  garantías sin escribir backend. Una API propia duplicaría la capa de datos y
  crearía una segunda superficie de autorización que mantener sincronizada con
  las políticas.
  - **La consecuencia manda desde ya:** ninguna invariante puede vivir solo en un
    Server Action, porque el móvil no ejecuta ese TypeScript. Las reglas bajan a
    Postgres (`check`, `not null`, funciones RPC) y los Server Actions se quedan
    como envoltorio fino que traduce errores a copy en español.
  - Esto no es trabajo «para el móvil»: arregla un fallo que ya existe. Hoy
    `createBookmark` encadena insert + etiquetas + colecciones **sin transacción**,
    y `setBookmarkTags` está escrito para no lanzar nunca, así que un fallo a
    mitad deja la entrada incompleta **en silencio**.
  - Capacitor y React Native siguen fuera de alcance (regla de `CLAUDE.md`).
- **Hallazgos críticos** (detalle y arreglo en `AUDIT.md`): `/api/fetch-meta` es
  un proxy abierto sin sesión ni límite que gasta nuestra cuota de Microlink y
  permite sondear hosts arbitrarios; `owner_id` admite NULL en `bookmarks` y
  `categories`, lo que crea filas invisibles a RLS y desactiva el antiduplicados
  —los NULL son distintos entre sí en un índice único—; no hay cabeceras de
  seguridad pese a que la app pinta contenido de terceros; no se puede recuperar
  la contraseña; y **no hay paginación en ningún sitio**, con `max_rows = 1000`
  recortando en silencio a partir de los 1.001 bookmarks.
- **Fases 9–13**: Endurecimiento (cierra con **v1.0.0**), Escala y rendimiento,
  Cuenta y acceso, Base para el móvil, y Producto. Más un bloque transversal de
  calidad. Cada tarea referencia su ID de hallazgo (`C1`, `R4`, `P1`…).
- **Lo que más falta en tests** no son más casos, sino **tests de políticas RLS**.
  Hay 143 casos, todos de lógica pura y componentes, y cero sobre la única
  frontera de autorización del producto. Un fallo ahí es una fuga de datos entre
  cuentas, no un bug.
- **Correcciones de documentación.** El ROADMAP daba por pendientes el deploy en
  Vercel y la caché de screenshots en Storage, ambos hechos. `ARCHITECTURE.md`
  seguía describiendo el multiusuario como «planificado, Fase 6» cinco semanas
  después de entregarlo, listaba 4 tablas de las 7 reales y su árbol de carpetas
  se quedaba en la Fase 1: actualizado por completo.
- **`mockup.html` no existe y nunca ha existido** — no está en el árbol de
  trabajo ni en ningún commit, pese a citarse como fuente de verdad visual en
  siete sitios, incluida la skill `/atenea-design-check`, cuya premisa entera es
  auditar contra él. `ARCHITECTURE.md` pasa a decirlo explícitamente y a tratar
  `DESIGN_SYSTEM.md` como única fuente visual, que es lo que ya era en la
  práctica. Queda por decidir si se crea la maqueta o se retiran las referencias.

### Perfiles: nombre de usuario y avatar generado — 2026-08-07

Primera pieza pensada para el **sistema colaborativo futuro**: hasta ahora la
identidad de una cuenta era su email, que no sirve para compartir.

- **Migración `20260807010000`**: tabla `profiles` (`username`, `avatar_seed`)
  ligada a `auth.users`, con RLS —lectura para autenticados (hará falta para
  resolver el nombre de otras personas), escritura solo del propio dueño—.
  El trigger `on_auth_user_created` pasa a crear también el perfil, y se hace
  backfill de las cuentas anteriores.
- **La unicidad se impone en la base de datos**, con un índice único sobre
  `lower(username)`, no en la aplicación. Comprobar «¿está libre?» y luego
  escribir es una condición de carrera: dos altas simultáneas con el mismo
  nombre pasarían ambas la comprobación. La server action solo traduce el error
  `23505` a un mensaje legible. La unicidad es **insensible a mayúsculas**:
  «Alex» y «alex» son la misma persona.
- **El email no se sustituye.** Mientras no haya nombre elegido, es lo que se
  muestra en primer plano; al elegir uno, el nombre pasa a primera línea y el
  email baja a la segunda, pero sigue visible y sigue viviendo en `auth.users`.
  Hay un test que fija esta regla.
- **Nombre y avatar se editan tocándolos** en Perfil, sin pantalla aparte.
  Formato: 3–24 caracteres, empieza por letra, minúsculas, dígitos, guion y
  guion bajo; con lista de nombres reservados (`admin`, `api`, rutas de la
  app…). Validado en cliente para dar mensaje inmediato y en la BD con un
  `check`, que es el que manda.
- **Avatares generados, no subidos** — decisión de sostenibilidad tomada antes
  de commitear la versión con imágenes. ATENEA es gratuita y de código abierto,
  así que su coste no puede crecer con el número de usuarios: no hay bucket, no
  hay imágenes servidas y no hay contenido subido que moderar. Solo se guarda
  una **semilla de 8 caracteres hex** (`profiles.avatar_seed`) desde la que se
  reconstruye el dibujo idéntico en todas partes.
  - **Dos fuentes de aleatoriedad, por motivos opuestos** (`avatar.ts`):
    `randomSeed()` usa `crypto.getRandomValues` —CSPRNG— porque al sortear un
    avatar interesa la máxima entropía real, y `Math.random()` no la garantiza.
    `mulberry32` es determinista y pinta la rejilla: tiene que dar siempre el
    mismo resultado o el avatar cambiaría en cada recarga.
  - Rejilla de 8×8 **simétrica respecto al eje vertical**: un sorteo célula a
    célula sin simetría produce manchas que el ojo no distingue entre sí; con
    espejo cada avatar tiene silueta propia. Los colores salen de la paleta de
    la app (los mismos acentos de las categorías por defecto), lo que evita que
    parezca ruido de televisión.
  - Se dibuja en **SVG** (`PixelAvatar`), no en canvas: nítido a cualquier
    tamaño, renderizable en servidor y sin JavaScript en cliente.
  - La semilla se sortea **en el servidor**: si viniera del cliente, cualquiera
    podría fijar la de otra persona llamando a la server action.
  - El avatar aparece también en el pie de la sidebar, que ahora muestra el
    nombre elegido en vez del email.
- Tests: +30 (`helpers.test.ts`, `avatar.test.ts`, `profile-identity.test.tsx`),
  incluidos determinismo del PRNG, uniformidad de su reparto, simetría de la
  rejilla y ausencia de colisiones en 2.000 semillas. Total 143.

### Capa móvil: navegación estilo app nativa — 2026-08-07

La app era **inutilizable en móvil**: la sidebar se solapaba con el contenido.
La causa era estructural, no un bug suelto — en `grid-cols-1` la sidebar pasaba a
ser la primera fila a ancho completo, y con `sticky top-0 h-screen` quedaba
fijada tapando la biblioteca. En toda la app (sin contar la landing) había
**7 utilidades responsive**: la capa móvil nunca se había hecho.

- **Decisión de alcance** (acordada con el mantenedor): se adoptan los
  **patrones de UX móvil** de apps como Revolut —tab bar inferior, bottom
  sheets, targets grandes— **conservando la identidad visual HackTheBox**. No se
  toca la paleta, la tipografía ni `mockup.html`. `DESIGN_SYSTEM.md` se amplía
  con una sección «Capa móvil» en vez de reescribirse.
- **`AppShell`** (nuevo): drawer deslizante + fondo oscurecido + tab bar
  inferior (Biblioteca · Favoritos · **+** · Perfil · Menú). La acción de añadir
  reutiliza el evento `ADD_BOOKMARK_EVENT` que ya existía para el atajo `N`, así
  que no hay acoplamiento nuevo. `Sidebar` pasa a devolver solo su contenido: el
  contenedor lo pone el shell y se **renderiza una sola vez**, reposicionándose
  con CSS (duplicarla habría repetido ids y formularios en el DOM).
- **Modales como bottom sheet** en móvil. La clase compartida vive en
  `components/ui/dialog-shell.ts` (los tres modales repetían la misma cadena).
  Usa `dvh` en vez de `vh`: con `vh`, la barra de direcciones del navegador móvil
  deja el modal cortado.
- **Accesibilidad**: el drawer cerrado se oculta con `visibility`, no solo con
  `transform` — un panel fuera de pantalla sigue siendo enfocable con el
  tabulador. Targets mínimos de 44px, inputs a 16px en móvil (por debajo, iOS
  Safari hace zoom al enfocar) y `env(safe-area-inset-bottom)` en la tab bar.
- **Bug corregido durante los tests**: el cierre del drawer al navegar dependía
  de la *identidad* del objeto `searchParams`, que cambia en cada render, así que
  se cerraba justo al abrirlo. Sustituido por comparación del valor serializado
  durante el render (patrón de React para reaccionar a cambios de props), sin
  `useEffect`.
- **Corrección tras probarlo en móvil** (feedback del mantenedor): el cajón
  lateral tapaba la tab bar al abrirse, así que abrir el «Menú» equivalía a
  perder la navegación. Rediseñado:
  - «Menú» pasa a ser **«Filtros»** — es lo que contiene de verdad
    (categorías, listas, etiquetas) — y sube como **hoja inferior que se detiene
    encima de la tab bar**, que queda siempre visible y con la pestaña marcada.
    El botón alterna: un segundo toque cierra.
  - La **marca y el pie de cuenta se ocultan en móvil**: son ruido en una hoja
    de filtros. El selector de tema se traslada a Perfil, que si no quedaría
    inalcanzable en móvil.
  - **Perfil usa el mismo armazón** que la biblioteca: conserva la tab bar en
    móvil y gana sidebar en escritorio (no la tenía). Fuera el enlace
    «← volver», que hacía que la pantalla se comportara como un emergente.
- **El alta deja de ser un modal**: `/app/nuevo` es una pantalla propia con el
  mismo armazón, así que conserva la tab bar. `AddBookmarkDialog` se elimina y
  su formulario se extrae a `AddBookmarkForm`, con un solo camino de código para
  móvil y escritorio (mantener modal en PC y pantalla en móvil habría duplicado
  la lógica del formulario). Los tres accesos —botón de la topbar, botón central
  de la tab bar y atajo `N`— pasan a navegar; el evento `ADD_BOOKMARK_EVENT` ya
  no hace falta y desaparece.
- **Título y descripción editables al crear una entrada** (móvil y escritorio).
  Antes solo se mostraban en la vista previa y se guardaban tal cual venían de
  Microlink, sin posibilidad de corregirlos. El prefill **no pisa lo que el
  usuario ya haya escrito**.
- **Separación filtros / ajustes** (feedback del mantenedor: la pestaña
  «Filtros» no era coherente). La tab bar pasa a llevar **solo destinos
  globales**: Biblioteca · Favoritos · **+** · Perfil · **Ajustes** (rueda).
  - Filtrar es contextual de la biblioteca, así que su disparador se traslada
    junto al buscador (`FiltersButton`, solo móvil). `AppShell` pasa a envolver
    la página entera y expone el estado de la hoja por contexto
    (`useFiltersSheet`), que es lo que permite abrirla desde el contenido.
  - **`/app/ajustes`** (nueva): apariencia, gestión de datos, atajos de teclado
    y cierre de sesión, en filas tipo lista de ajustes nativa. Va
    `force-dynamic`: es la única pantalla de `/app` sin datos propios, así que
    Next intentaba prerenderizarla y el `useSearchParams` del armazón lo impedía.
- **Perfil rediseñado mobile-first**, y ya no mezcla identidad con ajustes:
  - 7 cifras (entradas, favoritos, categorías, listas, etiquetas, altas en 30
    días y sin categoría — esta última en ámbar si hay pendientes) en rejilla de
    2 columnas en móvil y 3–4 en escritorio.
  - Rankings de **categorías y listas más usadas** con barra proporcional, cada
    fila enlazando a su filtro; nube de **etiquetas más usadas**; y cuándo se
    guardó la última entrada.
  - Estado vacío con llamada a la acción cuando la biblioteca no tiene nada.
  - `getLibraryStats` usa `count: "exact"` con `head: true`: devuelve solo
    números, sin descargar la biblioteca entera para contarla en el cliente.
- Tests: +14 (`app-shell.test.tsx`, `add-bookmark-form.test.tsx`), incluidos uno
  que fija que la tab bar siga accesible con la hoja abierta, otro que comprueba
  que la tab bar no lleva filtros y otro del prefill no destructivo. Total 113.

### Despliegue en Vercel y previsualizaciones reales — 2026-08-07

- **Producción en Vercel** (`atenea-nu.vercel.app`) conectada a **Supabase
  Cloud** (`hmjevrtyryziyprzkpwd`, eu-west-1, Postgres 17.6). Las 6 migraciones
  previas están aplicadas en remoto. Variables `NEXT_PUBLIC_SUPABASE_URL`,
  `NEXT_PUBLIC_SUPABASE_ANON_KEY` y `SUPABASE_SERVICE_ROLE_KEY` marcadas como
  *sensitive*. Nota: `NEXT_PUBLIC_*` se incrusta en build, así que cambiarlas
  exige redesplegar.
- **Vercel Analytics y Speed Insights** en `layout.tsx`. Se auto-desactivan
  fuera de Vercel, así que no envían nada en desarrollo local.
- **Previsualización real de las URLs en las cards.** Antes solo se usaba la
  `og:image`, así que ~30 % de los sitios (los que no la declaran) se quedaban
  en el degradado para siempre. Ahora:
  - `fetchMeta` hace una **segunda llamada con `screenshot=true` solo si el
    sitio no tiene `og:image`**. Medido en el plan gratuito: la `og:image`
    tarda 0,05 s y es permanente; la captura tarda 1,96 s y está limitada a
    25/día (`x-rate-limit-limit: 25`). Pedirla siempre habría multiplicado por
    40 la latencia de cada alta y agotado la cuota en 25 marcadores.
  - **Decisión de arquitectura**: las capturas de Microlink traen
    `expires` a ~18 h, así que guardarlas en `bookmarks.screenshot_url` habría
    hecho que las cards volvieran al degradado al día siguiente **en silencio**
    (el `onError` de la card lo habría tapado). Se copian a un bucket
    `previews` de Supabase Storage (migración `20260807000000`, RLS por
    `owner_id` como primera carpeta, lectura pública) y se guarda la URL
    permanente. Las `og:image` no se copian: no caducan.
  - Degradación en tres niveles: preview persistida → `og:image` → degradado.
    Si la captura, la descarga o la subida fallan, se sigue guardando el
    marcador; una card sin preview es mejor que un alta fallida.
- Tests: +6 (`preview.test.ts` y prioridad `og:image` sobre captura). Total 99.

### Fase 8 — Crecimiento y comunidad (parcial) — 2026-06-30

Preparar el proyecto para crecer. Extensión de navegador e i18n se aplazan.

- **Colecciones / listas transversales**: una web puede estar en varias listas,
  de forma ortogonal a las categorías. Migración `20260630050000` (`collections`
  + `collection_bookmarks` N:M, RLS por usuario con el patrón `owner_id =
  auth.uid()`). Capa de datos (`listCollectionsWithCounts`,
  `getBookmarkCollections`, `setBookmarkCollections`), sección **"Listas"** en el
  sidebar (`CollectionNav`: crear/eliminar/filtrar con `?col=`), filtro
  combinable en `listBookmarks` (intersección de restricciones con las etiquetas)
  y **gestión de pertenencia desde el modal de detalle**.
- **Comunidad**: `docs/CONTRIBUTING.md` (puesta en marcha, checklist de calidad,
  estilo de commits, flujo de PR) y plantillas en `.github/` (issue forms de bug
  y propuesta + `PULL_REQUEST_TEMPLATE.md`).
- **PWA instalable**: `app/manifest.ts` (Next enlaza el manifest solo) + icono
  SVG (`public/icon.svg`), `theme_color`, `display: standalone`, `start_url:
  /app` y metadatos `appleWebApp`. _Pendiente de pulido_: iconos PNG 192/512 y
  un service worker offline (mejor tras el deploy).
- **Modo claro/oscuro**: tokens de tema claro bajo `:root[data-theme="light"]`
  (el verde neón se oscurece en claro para conservar contraste AA), script
  **anti-parpadeo** en `layout.tsx` (fija el tema antes del primer pintado,
  respeta `prefers-color-scheme` y `localStorage`) y `ThemeToggle` en el sidebar
  y la landing. Es una **v1** de la paleta clara; refinable con `/theme-engine`.
- **Decisión de alcance** (acordada con el mantenedor): la **landing pública**
  ya existía; se **aplazan** la **extensión de navegador** (codebase aparte) y la
  **i18n** (implica dependencia o refactor masivo), como esfuerzos propios.
- Tests: +5 (validación de colecciones). Total 93.

> ⚠️ Aplicar la nueva migración en local: `npm run up` (o `supabase db reset`).

### Fase 7 — Calidad de vida y robustez (parcial) — 2026-06-30

Funcionalidades de uso diario. Dos tareas se aplazan al primer deploy.

- **Detección de duplicados**: índice único `(owner_id, url)` (migración
  `20260630040000`). Como la URL se guarda normalizada, basta para evitar
  repetidos. `createBookmark` traduce el error `23505` a un mensaje claro
  ("Ya tienes guardada esta web") y la importación los salta en silencio.
- **Importar marcadores del navegador**: parser puro del formato estándar
  Netscape (`src/lib/bookmarks/import.ts`) — extrae los `<A HREF>`, normaliza,
  decodifica entidades y deduplica; ignora la jerarquía de carpetas. Acción
  `importBookmarks` (salta los que ya tienes) y UI de subida en el perfil.
- **Exportar a JSON**: ruta `GET /api/export` que descarga la biblioteca del
  usuario (webs + categoría + etiquetas) como adjunto. Protegida por sesión/RLS.
- **Atajos de teclado** (`KeyboardShortcuts`): **⌘/Ctrl+K** enfoca el buscador
  (con pista `⌘K` en el input) y **N** abre "Añadir web" (vía evento de ventana
  desacoplado, ignorando cuando escribes en un campo).
- **Gestión de datos** centralizada en `/app/profile` (importar/exportar).
- **Decisión de alcance** (acordada con el mantenedor): se **aplazan al deploy**
  la **comprobación de enlaces rotos** (el cron necesita despliegue) y la
  **caché de screenshots en Storage** (beneficio sobre todo en producción).
- Tests: +6 (parser de importación). Total 88.

> ⚠️ Aplicar la nueva migración en local: `npm run up` (o `supabase db reset`).

### Fase 6 — Autenticación y datos personales — 2026-06-30

Cada usuario tiene ahora su propia biblioteca privada.

- **Auth con email + contraseña** (Supabase Auth vía `@supabase/ssr`). Pantallas
  propias `/login` y `/signup` (`AuthForm`) y Server Actions `signUp`/`signIn`/
  `signOut` con validación pura testeada (`src/lib/auth/helpers.ts`).
- **Decisión de alcance** (acordada con el mantenedor): **sin correo todavía** —
  las confirmaciones por email están **desactivadas** (`enable_confirmations =
  false`), así el registro deja sesión activa al instante en local sin SMTP.
  **OAuth (Google/GitHub) aplazado**: requiere crear apps OAuth y secrets; el
  resto de la fase no lo bloquea.
- **Propiedad por usuario** (migración `20260630030000`): `owner_id` en
  `categories` y `bookmarks` (con `default auth.uid()`, así los inserts del
  cliente autenticado lo rellenan solos). El **slug de categoría** pasa a ser
  único **por usuario**.
- **RLS endurecido**: se sustituyen las políticas permisivas temporales (Fase 1)
  por aislamiento real (`owner_id = auth.uid()`) en categorías y bookmarks.
  `tags` queda como **vocabulario compartido** (lectura/inserción para
  autenticados) y lo sensible —qué bookmark tiene qué etiqueta— se protege en
  `bookmark_tags` (accesible solo si el bookmark es del usuario). `listTagsWith
  Counts` ahora deriva del propio `bookmark_tags` para no filtrar etiquetas
  ajenas.
- **Categorías por defecto por usuario**: trigger `on_auth_user_created` en
  `auth.users` que crea las 5 categorías del sistema para cada cuenta nueva.
  El `seed.sql` global queda vacío (las defaults ahora son por usuario).
- **Protección de rutas**: `proxy.ts` (Next 16 renombró `middleware` →
  `proxy`) refresca la sesión y redirige a `/login` el acceso no autenticado a
  `/app`. Las pantallas de acceso redirigen a `/app` si ya hay sesión.
- **Perfil básico** (`/app/profile`): email, fecha de alta, contadores y cierre
  de sesión. El sidebar muestra la cuenta y un botón de salir.
- Tests: +4 (validación de credenciales). Total 82.

> ⚠️ Aplicar la migración y recrear datos en local: `npm run up` (o
> `supabase db reset`). Los datos previos sin `owner_id` quedan invisibles bajo
> el nuevo RLS; crea una cuenta y el trigger generará tus categorías.
>
> Para **activar OAuth** más adelante: crear apps en Google/GitHub, añadir
> `client_id`/`secret` y configurar los providers en `supabase/config.toml`,
> más una ruta `/auth/callback` para el intercambio de código.

### Fase 5 — Notas, detalle y edición — 2026-06-30

Cada web pasa a tener una ficha completa, editable y enriquecible.

- **Vista de detalle + edición en un solo `<dialog>`** (`BookmarkDetailDialog`),
  coherente con los modales existentes (evitamos una ruta `/app/[id]` nueva).
  Modo "ver" con screenshot grande, metadatos, etiquetas y notas; modo "editar"
  con título, descripción, categoría, etiquetas y notas. Se abre al pulsar la
  preview o el título de una tarjeta/fila.
- **Notas en Markdown** con **render propio sin dependencias** (`src/lib/markdown.ts`):
  subconjunto seguro (encabezados, negrita, cursiva, código, listas, citas,
  enlaces validados) que **escapa el HTML primero** (anti-XSS) y solo permite
  esquemas `http(s)`/`mailto`. Estilos `.notes-prose` en `globals.css` con los
  tokens del sistema, sin plugin de tipografía. Función pura y testeada.
- **Botón "re-fetch"**: `refetchMeta` reextrae los metadatos de la URL guardada
  vía Microlink y **rellena el formulario** (sin escribir en BD) para que el
  usuario revise y guarde — así no se pisan ediciones manuales.
- **Favoritos**: acción `toggleFavorite` + estrella ámbar (`FavoriteButton`,
  optimista) en tarjetas, filas y detalle. Filtro **`?fav=1`** server-side,
  combinable con el resto.
- **Vistas en el sidebar** (`LibraryViews`): **Recientes** (vista por defecto,
  orden cronológico) y **Favoritos** (`?fav=1`), conservando los demás filtros.
- **`updateBookmark`**: edición completa con re-sincronización de etiquetas
  (reusa `setBookmarkTags`). La **URL no se edita** (es la identidad del
  bookmark; el trigger `updated_at` de Fase 0 marca la fecha de edición).
- **Sin migración nueva**: las columnas `notes`, `is_favorite`, `updated_at` y
  el trigger `set_updated_at` ya existían desde la Fase 0.
- Tests: +13 (render de Markdown, apertura de detalle y favorito en tarjeta).
  Total 78.

### Fase 4 — Búsqueda y filtrado — 2026-06-29

Encontrar cualquier web al instante: búsqueda, etiquetas, filtros y orden.

- **Búsqueda full-text** con una **columna `tsvector` generada** (título +
  descripción + url) e **índice GIN** (migración `20260629020000`). Config
  `'simple'` + búsqueda por **prefijo** (`término:*`) para una biblioteca
  bilingüe y un comportamiento "en vivo" predecible.
- **Arquitectura de filtros**: estado en la **URL** (`?cat=`, `?tag=`, `?q=`),
  filtrado **server-side** en Postgres, **combinable** y compartible. La
  **ordenación** (recientes/alfabético/categoría) es **client-side** y se
  **persiste en `localStorage`** (como el toggle de vista), por instantaneidad.
- **Sistema de etiquetas**: las tablas ya existían (Fase 0); ahora hay capa de
  datos (`listTagsWithCounts`, `setBookmarkTags`), **chips clicables** en sidebar
  y tarjetas (`TagChip`) e **input de tags en el modal** (lo aplazado en Fase 2).
  Las etiquetas se crean al vuelo al guardar un bookmark.
- **`LibrarySearch`**: buscador con **debounce** que actualiza `?q=` sin perder
  los demás filtros. `CategoryNav` y `TagChip` construyen sus enlaces con
  `buildAppQuery`, preservando la combinación de filtros.
- **Cabecera de resultados** con contador dinámico, resumen de filtros activos y
  acción **"limpiar"**.
- **Helpers puros y testeados**: `buildTsQuery`/`sortBookmarks` (`search.ts`),
  `buildAppQuery` (`filters.ts`), `normalizeTagName`/`parseTags` (tags).
- **Tooling**: alias de `server-only` a un stub vacío en `vitest.config.ts` para
  poder testear componentes cliente cuya cadena de imports toca código de
  servidor.
- Tests: +18 (search, filters, tags). Total 65.

> ⚠️ Aplicar la nueva migración en local: `npx supabase migration up` (o
> `npm run up`). La búsqueda `?q=` depende de la columna `search_tsv`.

### Fase 3 — Visualización: tarjetas y lista — 2026-06-29

Las webs guardadas ya se ven en la biblioteca, en dos vistas.

- **Capa de datos**: `listBookmarks(categoryId?)` (`src/lib/bookmarks/queries.ts`)
  lee los bookmarks más recientes con su categoría resuelta vía join
  (`category:categories(...)`). Acción `deleteBookmark` añadida a `actions.ts`.
- **`BookmarkCard`** (vista tarjeta): preview (screenshot real con _fallback_ a
  degradado), favicon (imagen real o **inicial** sobre el color de la categoría),
  título, host, descripción (3 líneas), tag de categoría con color, badge de
  estado y pie con tiempo relativo. Hover con elevación y glow neón.
- **`BookmarkRow`** (vista lista): filas compactas tipo tabla
  (nombre · url · descripción · categoría · estado), colapsables en móvil, con
  barra de acento neón al pasar el ratón.
- **`BookmarkLibrary`**: orquestador cliente con **toggle tarjetas/lista
  persistido en `localStorage`** (`atenea:view`), cabecera con contador dinámico
  y estado vacío contextual (sin entradas vs. categoría vacía). El borrado usa
  `useTransition` + confirmación.
- **Acciones por entrada** (`BookmarkActions`, compartido): **abrir** (pestaña
  nueva) y **eliminar**. Aparecen al hover/focus.
- **Helpers puros** en `format.ts` (`relativeTime` en español, `faviconInitial`),
  testeados.
- **Decisiones de alcance** (límites de fase del ROADMAP): los **tags** en las
  tarjetas y el **selector de orden** se posponen a la **Fase 4**; la **edición
  completa** por tarjeta es de la **Fase 5** (aquí solo abrir/eliminar).
- Tests: +12 (formato + componente `BookmarkCard`). Total 47.

### Fase 2 — Guardar webs con extracción automática — 2026-06-29

Núcleo de la app: pegar una URL y guardarla con sus metadatos.

- **Endpoint `POST /api/fetch-meta`**: llama a **Microlink** en el servidor (evita
  CORS y permite usar `MICROLINK_API_KEY` opcional). Mapeo de la respuesta a un
  tipo propio `BookmarkMeta` aislado como función pura (`mapMicrolinkResponse`),
  testeable sin red.
- **Normalización de URLs** (`src/lib/bookmarks/url.ts`): fuerza esquema https,
  host en minúsculas, elimina parámetros de tracking (`utm_*`, `fbclid`,
  `gclid`…), quita barra final salvo en la raíz. Base para la detección de
  duplicados de la Fase 7.
- **Server Action `createBookmark`** (mismo patrón que categorías) con validación
  pura en `helpers.ts`. Guarda en Supabase con la categoría asignada.
- **Modal "Añadir web"** (`<dialog>` nativo accesible): campo URL + botón fetch,
  **preview en vivo** (screenshot/favicon, título, host, descripción), **spinner**
  durante la extracción (respeta `prefers-reduced-motion`) y manejo de errores
  (URL inválida, sitio sin metadatos). El botón del Topbar pasó a un componente
  cliente (`AddBookmarkButton`) que controla el modal.
- **Decisión de alcance**: la maqueta incluye un input de **etiquetas** en el
  modal, pero el sistema de tags pertenece a la **Fase 4**; se pospone para no
  adelantar tablas/relaciones. El resto del modal respeta el `mockup.html`.
- **Sin migración nueva**: la tabla `bookmarks` ya se creó en la Fase 0.
- Tests: +18 (normalización de URLs, mapeo de Microlink, validación de bookmark).
  Total 35.

### Fase 0 y Fase 1 — 2026-06-29

**Fase 0 (cimientos) — cerrada** (salvo el primer deploy en Vercel, pendiente de
la cuenta del usuario):

- Supabase local operativo vía CLI. Puertos remapeados al rango **544xx** en
  `supabase/config.toml` para no colisionar con otros proyectos Supabase de la
  máquina. Studio desactivado en local por un problema de permisos de montaje de
  Docker Desktop (la app solo necesita DB + API + Auth).
- Migraciones aplicadas: esquema inicial + RLS. `seed.sql` con categorías por
  defecto.

**Fase 1 (modelo de datos y categorías) — completada:**

- **RLS** habilitado en todas las tablas con políticas permisivas temporales
  (anon/authenticated); se endurecerán a `owner_id = auth.uid()` en la Fase 6.
- **CRUD de categorías** con **Server Actions** (`src/lib/categories/actions.ts`)
  y capa de lectura (`queries.ts`) con contadores por categoría. Helpers puros
  (`slugify`, validación de color) en `helpers.ts`, testeados.
- **Sidebar** convertido en Server Component que lee categorías reales;
  interactividad en `CategoryNav` (crear/editar/eliminar, estado activo por
  `?cat=`).
- **Modal** de categoría con `<dialog>` nativo accesible + **selector de color**
  (swatches del sistema de diseño + color personalizado), sin dependencias extra.
- Tipos de BD en `src/lib/supabase/types.ts`, conectados a ambos clientes.
- Tests: 17 en total (helpers de categorías, ColorPicker, Topbar, Footer, cn).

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
