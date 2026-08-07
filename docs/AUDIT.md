# 🔎 AUDIT — Revisión integral (2026-08-07)

Revisión completa del proyecto tras cerrar las Fases 0–8 y desplegar en
producción. Cubre código, esquema SQL, configuración, CI y documentación.

Cada hallazgo lleva un **ID** estable para poder referenciarlo desde el
[ROADMAP](./ROADMAP.md), issues y mensajes de commit.

**Cómo leerlo:** los bloques están ordenados por urgencia. `C` = crítico,
`R` = robustez y escala, `A2` = cuenta y acceso, `P` = producto, `Q` = calidad,
`M` = preparación para el móvil.

---

## 🧭 Punto de partida

Lo que ya está bien y **no** hay que tocar, para que la lista de abajo no dé una
impresión equivocada:

- **RLS por `owner_id` en las 7 tablas**, con políticas por operación y las
  tablas puente (`bookmark_tags`, `collection_bookmarks`) protegidas vía
  `exists(...)` contra la tabla padre. Es la decisión de seguridad correcta.
- **Lectura solo desde Server Components** con módulos marcados `server-only`;
  escritura solo desde Server Actions que devuelven una unión discriminada
  (`{ ok: true } | { ok: false; error }`) en vez de lanzar.
- **Errores de Postgres traducidos a copy en español** por código (`23505`,
  `23514`) en lugar de comprobar-y-escribir, que sería una condición de carrera.
- **Búsqueda full-text con `tsvector` generado** e índice GIN, con `simple` como
  configuración elegida a conciencia para una biblioteca bilingüe.
- **143 casos de test** de lógica pura y componentes, y CI que corre lint,
  typecheck, test y build en cada push.

---

## 🚨 C · Crítico

### C1 · `/api/fetch-meta` es un proxy abierto

[`src/app/api/fetch-meta/route.ts`](../src/app/api/fetch-meta/route.ts)

El handler valida que el cuerpo sea JSON y que la URL sea normalizable, y nada
más. **No comprueba sesión ni limita la frecuencia.** Es el único punto de
entrada del proyecto que no está detrás de la sesión o de RLS.

Dos consecuencias, y la segunda es la seria:

1. Cualquiera puede quemar la cuota de Microlink —medida en producción:
   `x-rate-limit-limit: 25` al día— usando **nuestra** `MICROLINK_API_KEY`. Un
   script trivial deja la extracción de metadatos rota para los usuarios reales.
2. Convierte la app en un **sondeador de URLs arbitrarias por delegación**: quien
   llame al endpoint decide a qué host se conecta nuestro servidor. Es la forma
   básica de SSRF de reconocimiento.

**Arreglo:** exigir sesión (`auth.getUser()`), limitar por usuario y rechazar
hosts privados (`localhost`, `127.0.0.0/8`, `10/8`, `172.16/12`, `192.168/16`,
`169.254/16`, IPv6 local) antes de salir a la red. La versión definitiva es
[M3](#m3--fetch-meta-como-edge-function): moverlo a una Edge Function de
Supabase, que trae la autenticación de serie y además sirve al móvil y a la
extensión.

### C2 · `owner_id` admite NULL en `bookmarks` y `categories`

`supabase/migrations/20260630030000_auth_ownership.sql`

```sql
alter table public.bookmarks
  add column if not exists owner_id uuid
  references auth.users (id) on delete cascade default auth.uid();
```

Hay `default auth.uid()`, pero **no hay `not null`**. `collections` sí lo tiene
(`owner_id uuid not null`), así que la incoherencia es entre migraciones, no una
decisión.

Dos efectos:

- Una fila con `owner_id` nulo **no satisface ninguna política RLS**: es
  invisible, no editable y no borrable desde la app. Queda ocupando espacio para
  siempre. La propia migración lo advierte para los datos previos, pero nunca
  añade la restricción ni los limpia.
- Rompe el antiduplicados. En un índice único b-tree **los NULL son distintos
  entre sí**, así que `bookmarks_owner_url_key (owner_id, url)` no impide dos
  filas con la misma URL si el owner es nulo.

**Arreglo:** migración que limpie o reasigne las filas huérfanas y luego
`alter column owner_id set not null` en ambas tablas.

### C3 · Sin cabeceras de seguridad

No existe `vercel.json` y [`next.config.ts`](../next.config.ts) está vacío. La
app se sirve sin `Content-Security-Policy`, `Strict-Transport-Security`,
`X-Frame-Options`/`frame-ancestors`, `Referrer-Policy` ni `Permissions-Policy`.

Importa más de lo normal aquí porque la app **renderiza contenido de terceros**:
títulos, descripciones e imágenes de preview de webs arbitrarias. Sin CSP, un
fallo de escapado en cualquier punto se convierte directamente en XSS con acceso
a la sesión de Supabase.

**Arreglo:** `headers()` en `next.config.ts` (mejor que `vercel.json`: viaja con
el código y funciona en local). CSP en `report-only` primero para no romper la
landing con GSAP ni las imágenes de Storage.

### C4 · No se puede recuperar la contraseña

`src/lib/auth/`, `supabase/config.toml`

Solo hay `signUp`, `signIn` y `signOut`. **No hay recuperación de contraseña**, y
tampoco existe la ruta `/auth/callback` que cualquier flujo por enlace necesita.
Quien olvide su contraseña pierde la cuenta y su biblioteca, sin vía de rescate
salvo tocar la base de datos a mano.

Se suma que `[auth.email] enable_confirmations = false`: **cualquiera puede
registrarse con un correo que no es suyo**. Fue una decisión consciente al no
haber SMTP, pero en producción ya no es sostenible: sin verificar el correo, la
recuperación por email tampoco es confiable.

**Arreglo:** SMTP real → `enable_confirmations = true` → `/auth/callback` →
`resetPasswordForEmail` + pantalla de nueva contraseña. En este orden, porque
cada paso depende del anterior.

### C5 · `.mcp.json` versionado con el proyecto de producción

[`.mcp.json`](../.mcp.json) está en el repo (no ignorado) y contiene el
project-ref de producción `hmjevrtyryziyprzkpwd` con
`features=docs,account,database,debugging,development,functions,branching`.

El ref por sí solo no da acceso —hace falta autorizar— pero es información de
producción publicada en un repo abierto, y el fichero le ofrece a cualquier
agente que alguien ejecute un servidor MCP con alcance de cuenta y base de datos
apuntando a producción por defecto.

**Arreglo:** ignorar `.mcp.json` y dejar `.mcp.json.example` con el ref
sustituido por un marcador. Si se quiere mantener el MCP versionado, que apunte
al proyecto **local**, no al de producción.

### C6 · Sin paginación en ningún sitio

[`src/lib/bookmarks/queries.ts`](../src/lib/bookmarks/queries.ts) ·
[`src/app/api/export/route.ts`](../src/app/api/export/route.ts)

`listBookmarks` no tiene `.range()` ni `.limit()`: cada navegación a `/app` trae
**la biblioteca entera**, con todas las etiquetas y la categoría de cada entrada.
`/api/export` hace lo mismo.

Y hay un límite oculto: `max_rows = 1000` en `supabase/config.toml`. Al llegar a
1.001 bookmarks, PostgREST **recorta en silencio** — sin error, sin aviso. El
usuario simplemente dejará de ver entradas antiguas y el export dejará de estar
completo. Es el fallo más difícil de diagnosticar de toda la lista.

Con el móvil en el horizonte esto además se paga en datos y batería del usuario.

**Arreglo:** paginación **por cursor** (`created_at`, `id`) y no por offset —ver
[M5](#m5--paginación-por-cursor)— con scroll infinito en la biblioteca, y
paginado por lotes en el export.

### C7 · Previews huérfanas en Storage

`supabase/migrations/20260807000000_preview_storage.sql`

Al borrar un bookmark, Postgres hace cascada en sus tablas, pero el objeto
`previews/<uid>/<bookmark_id>.png` **se queda en Storage para siempre**. No hay
trigger, ni Edge Function, ni cron que lo recoja.

En una app gratuita cuyo coste no debe crecer con el número de usuarios —el
criterio explícito que se aplicó para generar los avatares en vez de subirlos—
es una fuga de almacenamiento que solo va a más.

**Arreglo:** borrar el objeto en la propia acción de borrado (más simple), o un
trigger `after delete` que encole la limpieza. Y un barrido puntual de lo ya
huérfano.

---

## 🛠️ R · Robustez y escala

- **R1 · Contar categorías descargando toda la tabla.**
  `listCategoriesWithCounts` ([`src/lib/categories/queries.ts`](../src/lib/categories/queries.ts))
  hace `select("category_id")` de **todos** los bookmarks para contarlos en
  JavaScript. `getLibraryStats` ([`src/lib/bookmarks/stats.ts`](../src/lib/bookmarks/stats.ts))
  ya resuelve bien el mismo problema con `count: "exact", head: true`. Unificar
  el criterio, o mejor: una vista/RPC de agregación que devuelva los contadores
  en una sola consulta.

- **R2 · Cada página consulta dos veces lo mismo.**
  [`<Sidebar>`](../src/components/layout/sidebar.tsx) es un Server Component
  async que pide categorías, colecciones, etiquetas y perfil por su cuenta — y
  `/app` y `/app/profile` ya habían pedido lo mismo. Se duplican consultas en
  cada carga. **Arreglo:** envolver las funciones de `queries.ts` en `cache()` de
  React, que deduplica dentro del mismo render sin cambiar ni una llamada.

- **R3 · Faltan los índices de la consulta caliente.**
  La biblioteca lista los bookmarks de un usuario ordenados por `created_at desc`,
  pero los índices están sueltos (`bookmarks_owner_id_idx`,
  `bookmarks_created_at_idx`). Hace falta el **compuesto**
  `(owner_id, created_at desc)`, y uno **parcial**
  `(owner_id, created_at desc) where is_favorite` para el filtro `?fav=1`.
  Es lo que hará que la paginación por cursor de C6 sea barata de verdad.

- **R4 · El matcher del proxy deja fuera media app.**
  [`src/proxy.ts`](../src/proxy.ts) usa `matcher: ["/app", "/app/:path*"]`, así
  que la cookie de sesión **no se refresca** en `/`, `/login`, `/signup` ni
  `/api/*` — rutas que sí llaman a `auth.getUser()`. Resultado: sesiones que
  parecen caducadas al volver a la app tras un rato. Ampliar al matcher estándar
  con exclusión de estáticos.

- **R5 · Invariantes que solo existen como comentario.**
  `bookmarks.status` admite cualquier texto; el conjunto `live | down | moved`
  vive únicamente en un comentario SQL, aunque `DESIGN_SYSTEM.md` lo trate como
  una máquina de estados con badges. Tampoco hay formato en `categories.color`
  (se asume hex en todo el código) ni longitud en `name`, `slug` o `tags.name`.
  `profiles` sí lo hace bien, con `check` de formato para `username` y
  `avatar_seed`: **replicar ese criterio**. Deja de ser cosmético en cuanto el
  móvil escriba directo contra la base de datos (ver [M2](#m2--las-invariantes-bajan-a-postgres)).

- **R6 · Dos funciones de trigger idénticas y sin `search_path`.**
  `set_updated_at()` y `touch_profile_updated_at()` son byte a byte la misma
  función. Ninguna fija `search_path`, lo que dispara el aviso
  `function_search_path_mutable` del linter de Supabase — solo `handle_new_user`
  lo hace bien (`security definer set search_path = public`). Unificar en una.

- **R7 · `previews_update_own` sin `with check`.**
  La política tiene `using` pero no `with check`, así que un `update` podría
  mover un objeto **fuera** de la carpeta de su dueño (la política de `insert` no
  se aplica a un update). Asimétrico con las otras tres políticas del bucket.

- **R8 · `tags` no tiene dueño ni política de borrado.**
  Hay `select` e `insert` para autenticados, pero **ningún `delete`**: las
  etiquetas que se quedan sin uso se acumulan indefinidamente sin forma de
  recogerlas. Además el vocabulario es global entre usuarios (deliberado, según
  el comentario de la migración), lo que significa que los nombres de etiqueta de
  una persona son legibles por todas. Decidir: documentarlo como intencionado o
  darle `owner_id` como al resto.

- **R9 · Revalidación incompleta.**
  Las mutaciones hacen `revalidatePath("/app")` pero no `/app/nuevo` ni
  `/app/profile`, que muestran los mismos contadores en la sidebar y se quedan
  desfasados.

- **R10 · Enlaces rotos: especificado, nunca implementado.**
  `DESIGN_SYSTEM.md` define los badges `LIVE` / `DOWN` / `MOVED`, pero
  `bookmarks.status` nunca sale de `'live'`. No hay `vercel.json` con `crons`, ni
  columna `last_checked_at`. Estaba aplazado «hasta el deploy» — el deploy ya
  ocurrió, así que está **desbloqueado**.

- **R11 · Código muerto.**
  [`src/lib/supabase/client.ts`](../src/lib/supabase/client.ts) no lo importa
  nadie: todo el acceso a datos pasa por el cliente de servidor. Se puede borrar…
  salvo que se decida conservarlo para [M1](#m1--las-escrituras-multipaso-pasan-a-rpc),
  donde el móvil usará exactamente ese patrón. Documentar cuál de las dos.

- **R12 · `<img>` remoto con un `biome-ignore` heredado.**
  [`bookmark-card.tsx`](../src/components/library/bookmark-card.tsx) silencia
  `noImgElement` con el motivo «preview remoto sin configurar next/image
  (Fase 3)». Desde que las previews viven en Supabase Storage el motivo ya no
  aplica: se puede configurar `images.remotePatterns` y usar `next/image`, o como
  mínimo poner `width`/`height`/`loading="lazy"` para quitar el salto de layout.

---

## 🔑 A2 · Cuenta y acceso

| ID | Qué falta | Nota |
|---|---|---|
| A2.1 | Recuperar contraseña | Ver [C4](#c4--no-se-puede-recuperar-la-contraseña). Necesita `/auth/callback`, que no existe. |
| A2.2 | Confirmación de email en producción | Requiere SMTP real. Bloquea A2.1. |
| A2.3 | OAuth Google/GitHub | **Alto valor para el móvil**: el mismo flujo PKCE sirve para web y nativo. Hacerlo antes evita rehacer auth después. |
| A2.4 | Cambiar email y contraseña desde `/app/ajustes` | Hoy la pantalla de ajustes no permite gestionar la cuenta. |
| A2.5 | Borrar cuenta (RGPD) | Hoy **no se puede**. La portabilidad ya está cubierta por el export JSON; falta el derecho de supresión. Necesita RPC `security definer` o Edge Function con service-role. |
| A2.6 | MFA / TOTP | Supabase lo soporta y está desactivado. Opcional, anotado para no perderlo de vista. |
| A2.7 | `SUPABASE_SERVICE_ROLE_KEY` documentada pero sin usar | Aparece en `.env.example` y `DEPLOYMENT.md`; `grep -rn SERVICE_ROLE src/` no devuelve nada. O la consume A2.5, o se retira: una clave con ese poder no debe estar configurada «por si acaso». |

---

## 🌱 P · Producto y crecimiento

- **P1 · Colecciones públicas compartibles.** Página de solo lectura por slug.
  Es la función con mejor relación valor/coste del documento: convierte cada
  usuario en difusión, encaja con «colecciones colaborativas» de las ideas
  futuras y reutiliza el modelo de colecciones que ya existe. Necesita
  `collections.is_public`, una política RLS de `select` para anónimos acotada a
  ese flag, la ruta pública y OG dinámico.
- **P2 · Acciones en lote.** Seleccionar varias entradas para mover de categoría,
  etiquetar o borrar. Hoy todo es de una en una, y el borrado usa
  `window.confirm`, que además es la única pieza de UI que ignora el sistema de
  diseño.
- **P3 · Estado leído / por leer** con su filtro. Convierte la biblioteca en cola
  de lectura, que es el uso natural en móvil.
- **P4 · La búsqueda no cubre lo que el usuario escribe.** `search_tsv` indexa
  título, descripción y URL. **No indexa las notas** —que son justo el texto
  personal que la Fase 5 añadió— ni los nombres de etiqueta. Y sin la extensión
  `unaccent`, buscar «diseño» no encuentra «diseno». Ampliar la columna generada
  y añadir la extensión.
- **P5 · Detección de duplicados al pegar.** El índice único ya evita el
  duplicado, pero el usuario se entera al enviar, vía error `23505`. Avisar
  mientras pega es el mismo dato mostrado a tiempo.
- **P6 · La PWA está a medias.** Hay manifest y **un solo `icon.svg`**: faltan
  los PNG 192/512 que exigen Android y el instalador de escritorio, y no hay
  service worker ni caché offline. En un producto orientado a móvil, poder leer
  la biblioteca sin cobertura es lo que más se nota — y baja la urgencia de la
  app nativa.
- **P7 · i18n español/inglés.** Todo el copy está incrustado en el JSX. Cuanto
  más tarde se haga, más caro; y condiciona cualquier lanzamiento internacional,
  incluido el del móvil.
- **P8 · Extensión de navegador.** Comparte necesidad con el móvil: un punto de
  entrada de escritura que no sea un Server Action. Con [M1](#m1--las-escrituras-multipaso-pasan-a-rpc)
  y [M3](#m3--fetch-meta-como-edge-function) hechos, sale casi gratis.
- **P9 · Realtime encendido y sin usar.** `realtime` está habilitado en
  `config.toml` y nadie se suscribe. O se aprovecha —sincronía entre pestañas y
  dispositivos, muy visible en móvil— o se apaga.

---

## ✅ Q · Calidad y deuda

- **Q1 · La cobertura está desequilibrada.** 143 casos, todos de lógica pura y 7
  componentes. **Cero** para Server Actions, `queries.ts`, los dos route handlers
  y `updateSession`. Y lo que más falta son **tests de políticas RLS**: son la
  única frontera de autorización del producto —los Server Actions delegan en
  ellas casi por completo— y hoy no las verifica nada. Un fallo ahí es una fuga
  de datos entre cuentas, no un bug. Se pueden escribir con pgTAP o con un script
  que use dos JWT distintos contra la Supabase local en CI.
- **Q2 · `npm run test:coverage` no funciona**: el script existe pero
  `@vitest/coverage-v8` no está en `devDependencies`.
- **Q3 · Los tipos de Supabase se mantienen a mano.**
  [`src/lib/supabase/types.ts`](../src/lib/supabase/types.ts) se edita
  manualmente, así que puede derivar del esquema real sin que nada lo detecte
  (el propio fichero documenta el comando `supabase gen types` en su cabecera).
  Generarlos y comprobar en CI que no hay diff.
- **Q4 · Sin hook pre-commit.** La única barrera es CI. Un `pre-commit` con lint
  y typecheck ahorra viajes de ida y vuelta.
- **Q5 · Seguridad de la cadena de suministro mínima.** `security.yml` es solo
  `npm audit`. Faltan Dependabot y CodeQL, ambos gratis en repos públicos.
- **Q6 · CI no toca la base de datos.** No aplica migraciones ni pasa
  `supabase db lint`: un error de SQL solo aparece al hacer `db push` a
  producción.

### Q7 · Deuda documental

- **`mockup.html` no existe, y nunca ha existido.** No está en el árbol de
  trabajo ni en ningún commit del historial — los tres commits cuyo *mensaje*
  menciona un mockup nunca añadieron el fichero. Pero se cita como fuente de
  verdad en **siete sitios**: `CLAUDE.md` (×3), `ARCHITECTURE.md`,
  `CONTRIBUTING.md`, `biome.json` y —lo importante— la skill
  **`/atenea-design-check`, cuya premisa entera es auditar contra él**. Esa skill
  hoy no puede hacer lo que promete. **Decidir una de dos:** crear el mockup, o
  retirar las siete referencias y dejar `DESIGN_SYSTEM.md` como única fuente de
  verdad visual, que es lo que ya es en la práctica.
- **`README.md` marca las Fases 2–8 como `🔜`** estando todas entregadas. Además:
  «Demo en vivo» apunta a `#` con la app en producción, las capturas son
  marcadores vacíos, y lista shadcn/ui en el stack cuando solo hay `cn()` y un
  helper de clases.
- **Enlaces `TU_USUARIO` sin sustituir** en `README.md`, `ROADMAP.md`,
  `CONTRIBUTING.md` y `.github/ISSUE_TEMPLATE/config.yml`.
- **`ARCHITECTURE.md` es el documento más desfasado**: dice «Multiusuario
  (planificado, Fase 6)… no se implementa todavía» cinco semanas después de
  entregarlo, describe `/app` como «futura ruta protegida», lista 4 tablas de las
  7 reales y su árbol de carpetas omite todo lo posterior a la Fase 1.
- **`ROADMAP.md` tiene dos casillas mal**: «Primer deploy en Vercel» y «Caché de
  screenshots en Supabase Storage» siguen sin marcar **estando hechas** (la
  segunda, por la migración `20260807000000_preview_storage.sql`).
- **`DEPLOYMENT.md`** afirma que `supabase start` levanta Studio, pero
  `[studio] enabled = false` en `config.toml`.
- **`CHANGELOG.md`**: 14 entradas, todas bajo `[Sin publicar]`, con
  `version: 0.1.0`, pese a declarar que «las versiones se alinearán con los hitos
  del ROADMAP». Con las Fases 0–8 cerradas y la app en producción, **toca
  etiquetar una v1.0.0**.

---

## 📱 M · Preparación para la app móvil (decisión de arquitectura)

> **Decisión.** El futuro cliente nativo hablará **directo con Supabase**
> (`supabase-js` + PKCE) contra **RLS**. Ni API REST propia, ni BFF.

**Por qué.** RLS ya es la frontera de autorización real del producto: los Server
Actions apenas comprueban nada por su cuenta porque la base de datos ya lo hace.
Un cliente nativo con el JWT del usuario obtiene exactamente las mismas garantías
sin escribir una línea de backend. La alternativa —una API `/api/v1/*` en
Next— duplicaría la capa de datos actual y añadiría una segunda superficie de
autorización que mantener sincronizada con las políticas.

**La consecuencia operativa es una sola, y es exigente:**

> **Ninguna invariante puede vivir solo en un Server Action**, porque el móvil no
> ejecuta ese TypeScript. Lo que hoy garantiza el código tiene que garantizarlo
> el esquema.

Nada de esto es trabajo «para el móvil»: los cinco puntos arreglan problemas que
la web ya tiene hoy.

### M1 · Las escrituras multipaso pasan a RPC

`createBookmark` encadena, desde TypeScript y **sin transacción**: insertar el
bookmark → `setBookmarkTags` (borrar enlaces, buscar tags, insertar los que
falten, reenlazar) → asignar colecciones. Si algo falla a mitad, la entrada queda
a medias, y `setBookmarkTags` está escrito para no lanzar nunca («las etiquetas
son secundarias»), así que el fallo es **silencioso**.

Una función `create_bookmark_with_tags(...)` en Postgres lo hace **atómico**, y
la sirve igual la web (`supabase.rpc`), el móvil y la extensión. Los Server
Actions se quedan como envoltorio fino que traduce errores a copy en español —
que es lo que mejor hacen.

### M2 · Las invariantes bajan a Postgres

[R5](#-r--robustez-y-escala) y [C2](#c2--owner_id-admite-null-en-bookmarks-y-categories)
dejan de ser higiene y pasan a ser requisito: `check` en `status`, formato en
`color`, longitudes, `not null` en `owner_id`. `profiles` ya marca el patrón a
seguir.

### M3 · `fetch-meta` como Edge Function

Moverlo de route handler de Next a Edge Function de Supabase lo hace invocable
con el mismo JWT desde web, móvil y extensión, y **resuelve [C1](#c1--apifetch-meta-es-un-proxy-abierto)
de paso**, porque la autenticación viene integrada. `edge_runtime` ya está
habilitado en `config.toml` y no existe todavía `supabase/functions/`.

### M4 · Auth con PKCE y deep links

Al montar OAuth ([A2.3](#-a2--cuenta-y-acceso)), configurar el flujo PKCE y las
redirect URLs de deep link desde el principio. Hacerlo después significa rehacer
la autenticación entera.

### M5 · Paginación por cursor

Al resolver [C6](#c6--sin-paginación-en-ningún-sitio), usar cursor
(`created_at`, `id`) y no offset. Es lo que necesita un scroll infinito nativo, y
es además lo correcto para la web: con offset, insertar una entrada mientras se
pagina duplica o salta resultados.

### M6 · Capacitor / React Native: todavía no

Regla vigente de `CLAUDE.md`. Ninguna de las decisiones anteriores lo bloquea —
justamente al contrario, es lo que lo deja preparado.

---

## 🗂️ Dónde se ejecuta cada cosa

| Fase | Contenido |
|---|---|
| [Fase 9 — Endurecimiento](./ROADMAP.md) | C1–C7, R4, R5, R6, R7, R11 · cierra con **v1.0.0** |
| Fase 10 — Escala y rendimiento | C6 (cursor), R1, R2, R3, R9, R10, R12, P9 |
| Fase 11 — Cuenta y acceso | A2.1–A2.7, con PKCE desde el principio (M4) |
| Fase 12 — Base para el móvil | M1, M2, M3, P4, Q3 |
| Fase 13 — Producto | P1, P2, P3, P5, P6, P7, P8 |
| Transversal | Q1, Q2, Q4, Q5, Q6, Q7 |
