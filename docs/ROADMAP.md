# 🗺️ Roadmap de ATENEA

Este roadmap está dividido en **fases**, donde cada fase está pensada para completarse en **una sesión de trabajo completa**. Cada fase deja la aplicación en un estado funcional y desplegable.

**Leyenda:** ⬜ Pendiente · 🟦 En progreso · ✅ Completado

---

## 🧱 Fase 0 — Cimientos del proyecto

> **Objetivo:** dejar el proyecto arrancable, con la base de datos conectada y el diseño base aplicado.

- ✅ Inicializar proyecto Next.js 16 con TypeScript y App Router
- ✅ Configurar Tailwind CSS (v4) + shadcn/ui (helper `cn`, primitivas bajo demanda)
- ✅ Aplicar el sistema de diseño (ver `DESIGN_SYSTEM.md`): variables de color, tipografía, tokens
- ✅ Crear proyecto en Supabase y conectar variables de entorno (local vía Supabase CLI)
- ✅ Definir esquema inicial de base de datos (`bookmarks`, `categories`, `tags`, `bookmark_tags`)
- ✅ Configurar layout base: sidebar + área principal (ruta `/app`)
- ✅ Crear `.env.example`, `.gitignore` y estructura de carpetas
- ✅ Primer deploy en Vercel _(producción en `atenea-nu.vercel.app` + Supabase Cloud; ver `docs/DEPLOYMENT.md`)_

**Entregable:** app desplegable, con diseño base y BD conectada.

---

## 🗂️ Fase 1 — Modelo de datos y categorías

> **Objetivo:** poder crear, editar y borrar categorías personalizadas con color.

- ✅ Tabla `categories` con campos: `id`, `name`, `slug`, `color`, `created_at`
- ✅ Políticas RLS (Row Level Security) en Supabase _(permisivas temporales; se endurecen a por-usuario en Fase 6)_
- ✅ CRUD de categorías (crear, listar, editar, eliminar) vía Server Actions
- ✅ Componente de sidebar con lista de categorías y contador
- ✅ Selector de color al crear categoría (swatches + color personalizado)
- ✅ Modal "Nueva categoría" (`<dialog>` nativo accesible)
- ✅ Estado activo de categoría seleccionada (vía `?cat=` en la URL)

**Entregable:** gestión completa de categorías desde la interfaz.

---

## 🔗 Fase 2 — Guardar webs con extracción automática

> **Objetivo:** el corazón de la app — pegar una URL y guardar la web con sus metadatos.

- ✅ Tabla `bookmarks`: `id`, `url`, `title`, `description`, `favicon_url`, `screenshot_url`, `category_id`, `created_at` _(ya creada en Fase 0; migración `20260629000000_init_schema.sql`)_
- ✅ Endpoint `POST /api/fetch-meta` que llama a Microlink
- ✅ Normalización de URLs (quitar tracking params, unificar formato)
- ✅ Modal "Añadir web" con campo URL + botón fetch
- ✅ Preview en vivo dentro del modal antes de guardar
- ✅ Estado de carga (spinner) durante la extracción
- ✅ Guardar bookmark en Supabase con categoría asignada
- ✅ Manejo de errores (URL inválida, sitio sin metadatos)

**Entregable:** flujo completo de añadir una web funcionando de principio a fin. _(Las etiquetas del modal se posponen a la Fase 4, donde vive el sistema de tags.)_

---

## 🖼️ Fase 3 — Visualización: tarjetas y lista

> **Objetivo:** mostrar las webs guardadas en las dos vistas.

- ✅ Componente `BookmarkCard` (vista tarjeta): preview, favicon, título, url, descripción
- ✅ Grid responsive de tarjetas
- ✅ Vista lista tipo tabla (filas compactas)
- ✅ Toggle tarjetas/lista con persistencia de preferencia (`localStorage`)
- ✅ Tag de categoría con color sobre cada tarjeta
- ✅ Estados hover y animaciones sutiles
- ✅ Acciones por tarjeta: **abrir** y **eliminar** _(la edición completa es entregable de la Fase 5)_
- ✅ Estado vacío ("aún no has guardado nada")

**Entregable:** las webs guardadas se ven bien en ambas vistas.

---

## 🔍 Fase 4 — Búsqueda y filtrado

> **Objetivo:** encontrar cualquier web al instante.

- ✅ Búsqueda en vivo sobre título + url + descripción
- ✅ Filtrado por categoría desde sidebar _(ahora preserva los demás filtros)_
- ✅ Sistema de etiquetas (tabla `tags` + relación con bookmarks)
- ✅ Chips de etiquetas clicables para filtrar (sidebar y tarjetas)
- ✅ Combinación de filtros (categoría + etiqueta + texto) vía URL
- ✅ Contador dinámico de resultados
- ✅ Ordenación (recientes, alfabético, por categoría) — persistida en cliente
- ✅ Búsqueda full-text con `tsvector` de Postgres (prefijo `término:*`)

**Entregable:** sistema de búsqueda y filtrado completo.

---

## 📝 Fase 5 — Notas, detalle y edición

> **Objetivo:** enriquecer cada entrada con información personal.

- ✅ Campo de notas (markdown) por bookmark
- ✅ Vista de detalle al hacer clic: screenshot grande + metadatos + notas
- ✅ Edición completa de una entrada (título, descripción, categoría, tags, notas)
- ✅ Botón "re-fetch" para refrescar metadatos y preview
- ✅ Favoritos / marcar como destacado
- ✅ Sección de "recientes" y "favoritos" _(Favoritos = filtro `?fav=1`; Recientes = vista por defecto, orden cronológico)_

**Entregable:** cada web tiene su ficha completa y editable.

---

## 🔐 Fase 6 — Autenticación y datos personales

> **Objetivo:** que cada usuario tenga su propia biblioteca privada.

- ✅ Configurar Supabase Auth _(email + contraseña; OAuth Google/GitHub **aplazado** — requiere credenciales propias)_
- ✅ Pantallas de login y registro
- ✅ Asociar bookmarks y categorías al usuario (`owner_id`)
- ✅ Actualizar políticas RLS para aislar datos por usuario (`owner_id = auth.uid()`)
- ✅ Perfil de usuario básico (`/app/profile`)
- ✅ Middleware de protección de rutas (`proxy.ts` en Next 16)

**Entregable:** app multiusuario con datos privados por cuenta. _(OAuth y confirmación por email quedan listos para activar; ver CHANGELOG.)_

---

## ⚡ Fase 7 — Calidad de vida y robustez

> **Objetivo:** las funcionalidades que separan un proyecto de juguete de uno serio.

- ✅ Detección de duplicados al añadir (índice único `(owner_id, url)` normalizada)
- ✅ Importar marcadores del navegador (archivo HTML estándar)
- ✅ Exportar biblioteca a JSON
- ⬜ Comprobación de enlaces rotos (cron + badge LIVE/DOWN) _(ya **desbloqueado** por el deploy; se ejecuta en la Fase 10 — `R10`)_
- ✅ Atajos de teclado (`Cmd+K` buscar, `N` nueva entrada)
- ✅ Caché de screenshots en Supabase Storage _(migración `20260807000000_preview_storage.sql`)_

**Entregable:** app robusta y cómoda para uso diario real. _(La comprobación de enlaces rotos pasa a la Fase 10.)_

---

## 🚀 Fase 8 — Crecimiento y comunidad

> **Objetivo:** preparar el proyecto para atraer usuarios y estrellas.

- ✅ Landing page pública con capturas y demo _(ya existía: landing de marketing con GSAP)_
- ✅ Colecciones/listas transversales (una web en varias listas)
- ⬜ Extensión de navegador "Guardar en ATENEA" _(**aplazado**: codebase aparte, sesión propia)_
- ✅ PWA instalable (manifest + icono; iconos PNG y SW offline quedan como pulido)
- ✅ Modo claro/oscuro _(v1; paleta clara refinable con `/theme-engine`)_
- ⬜ Internacionalización (español/inglés) _(**aplazado**: implica dependencia/refactor; sesión propia)_
- ✅ Documentación para contribuir (`CONTRIBUTING.md`)
- ✅ Plantillas de issues y PRs

**Entregable:** proyecto listo para crecer en GitHub y recibir contribuciones. _(Extensión de navegador e i18n quedan como esfuerzos propios.)_

---

> ### 📍 Fin del primer ciclo
>
> Las Fases 0–8 entregaron el producto y lo pusieron en producción. Las fases
> siguientes salen de la revisión integral recogida en [`AUDIT.md`](./AUDIT.md),
> y cada tarea referencia su **ID** de hallazgo (`C1`, `R4`, `P1`…) para poder
> ir del roadmap al diagnóstico completo sin repetirlo aquí.
>
> **Rumbo:** la app es web ahora, con app móvil nativa en el futuro. La decisión
> tomada es que el cliente nativo hablará **directo con Supabase contra RLS**
> (ver `M` en `AUDIT.md`), lo que obliga a que **ninguna invariante viva solo en
> un Server Action**. Por eso la Fase 12 existe y las Fases 9–11 la preparan.

---

## 🛡️ Fase 9 — Endurecimiento

> **Objetivo:** cerrar los agujeros de seguridad y las incoherencias de esquema antes de que haya usuarios reales que sufran alguno. Es la fase que menos se ve y la más urgente.

- ⬜ Autenticar y limitar `POST /api/fetch-meta`, y rechazar hosts privados (`C1`)
- ⬜ `owner_id` a `not null` en `bookmarks` y `categories`, tras limpiar huérfanos (`C2`)
- ⬜ Cabeceras de seguridad en `next.config.ts`, con CSP en `report-only` primero (`C3`)
- ⬜ Sacar `.mcp.json` del repo y dejar un `.mcp.json.example` sin el ref de producción (`C5`)
- ⬜ Borrar la preview de Storage al borrar un bookmark + barrido de huérfanas (`C7`)
- ⬜ Ampliar el matcher de `proxy.ts` para que la sesión se refresque en toda la app (`R4`)
- ⬜ `check` en `bookmarks.status` y formato/longitud en `color`, `name`, `slug`, `tags.name` (`R5`)
- ⬜ Unificar `set_updated_at` / `touch_profile_updated_at` y fijarles `search_path` (`R6`)
- ⬜ `with check` en `previews_update_own` (`R7`)
- ⬜ Decidir y aplicar qué pasa con `src/lib/supabase/client.ts` (`R11`)
- ⬜ Etiquetar **v1.0.0** en el CHANGELOG cerrando las Fases 0–8

**Entregable:** misma app, sin superficie de ataque conocida y con el esquema diciendo la verdad. Primera versión publicada.

---

## 🚀 Fase 10 — Escala y rendimiento

> **Objetivo:** que la app siga funcionando con 1.000 bookmarks. Hoy no lo hace: PostgREST recorta en silencio a partir de `max_rows = 1000`.

- ⬜ Paginación **por cursor** en `listBookmarks` + scroll infinito en la biblioteca (`C6`, `M5`)
- ⬜ Paginado por lotes en `/api/export` (`C6`)
- ⬜ Contadores de categorías en SQL en vez de contando en JavaScript (`R1`)
- ⬜ `cache()` de React en `queries.ts` para deduplicar lo que `<Sidebar>` repite (`R2`)
- ⬜ Índice compuesto `(owner_id, created_at desc)` y parcial para favoritos (`R3`)
- ⬜ Revalidar también `/app/nuevo` y `/app/profile` en las mutaciones (`R9`)
- ⬜ Comprobación de enlaces rotos: `last_checked_at`, cron en `vercel.json`, badges LIVE/DOWN (`R10`) _(hereda de la Fase 7)_
- ⬜ `next/image` o `width`/`height`/`lazy` en las previews, y retirar el `biome-ignore` (`R12`)
- ⬜ Decidir sobre Realtime: aprovecharlo para sincronía entre dispositivos o apagarlo (`P9`)

**Entregable:** biblioteca grande navegable sin recortes silenciosos y sin consultas duplicadas.

---

## 🔑 Fase 11 — Cuenta y acceso

> **Objetivo:** que perder la contraseña deje de significar perder la biblioteca, y que se pueda salir del producto llevándose (o borrando) los datos.

- ⬜ SMTP real y `enable_confirmations = true` en producción (`A2.2`) _(bloquea al resto)_
- ⬜ Ruta `/auth/callback`, que hoy no existe (`A2.1`)
- ⬜ Recuperación de contraseña: `resetPasswordForEmail` + pantalla de nueva contraseña (`A2.1`, `C4`)
- ⬜ OAuth Google/GitHub **con flujo PKCE y redirect URLs de deep link** (`A2.3`, `M4`)
- ⬜ Cambiar email y contraseña desde `/app/ajustes` (`A2.4`)
- ⬜ Borrar cuenta (RGPD), vía RPC `security definer` o Edge Function (`A2.5`)
- ⬜ Resolver `SUPABASE_SERVICE_ROLE_KEY`: usarla en el borrado de cuenta o retirarla (`A2.7`)
- ⬜ _(Opcional)_ MFA/TOTP (`A2.6`)

**Entregable:** ciclo de vida completo de una cuenta, y auth que ya no habrá que rehacer para el móvil.

---

## 🧱 Fase 12 — Base para el móvil

> **Objetivo:** mover las reglas de negocio de TypeScript a Postgres, para que un cliente nativo con RLS obtenga las mismas garantías que la web. Arregla de paso un fallo silencioso que ya existe hoy.

- ⬜ `create_bookmark_with_tags(...)` y hermanas: escrituras multipaso **atómicas** en Postgres (`M1`)
- ⬜ Server Actions reducidos a envoltorio fino que traduce errores a copy en español (`M1`)
- ⬜ Verificar que las invariantes de la Fase 9 bastan para una escritura directa desde cliente (`M2`)
- ⬜ `fetch-meta` como Edge Function de Supabase, invocable con el mismo JWT (`M3`) _(sustituye a `C1`)_
- ⬜ Ampliar `search_tsv` a **notas** y nombres de etiqueta, y añadir `unaccent` (`P4`)
- ⬜ Tipos de Supabase generados con `supabase gen types` + comprobación de diff en CI (`Q3`)

**Entregable:** la web funciona igual, pero la lógica ya no está atada a Next. Extensión y app nativa pasan a ser trabajo de cliente.

> **No** se instala Capacitor ni React Native en esta fase (`M6`, regla de `CLAUDE.md`).

---

## 🌿 Fase 13 — Producto

> **Objetivo:** las funciones que hacen crecer la base de usuarios, una vez que los cimientos aguantan.

- ⬜ Colecciones públicas compartibles: `is_public`, RLS para anónimos, ruta pública, OG dinámico (`P1`)
- ⬜ Acciones en lote (mover, etiquetar, borrar en grupo) sustituyendo el `window.confirm` (`P2`)
- ⬜ Estado leído / por leer con su filtro (`P3`)
- ⬜ Aviso de duplicado al pegar la URL, antes de enviar (`P5`)
- ⬜ PWA completa: iconos PNG 192/512, service worker y lectura offline (`P6`)
- ⬜ Internacionalización español/inglés (`P7`) _(hereda de la Fase 8)_
- ⬜ Extensión de navegador «Guardar en ATENEA» (`P8`) _(hereda de la Fase 8; codebase aparte)_

**Entregable:** producto compartible, usable sin cobertura y abierto a quien no habla español.

---

## 🧪 Transversal — Calidad (sin fase propia)

> **Objetivo:** se va resolviendo durante las Fases 9–13, no en una sesión aparte.

- ⬜ **Tests de políticas RLS** (pgTAP o dos JWT contra la Supabase local en CI) (`Q1`) — _lo más valioso que falta: hoy nada verifica la única frontera de autorización del producto_
- ⬜ Tests de Server Actions, `queries.ts`, route handlers y `updateSession` (`Q1`)
- ⬜ Instalar `@vitest/coverage-v8` para que `npm run test:coverage` funcione (`Q2`)
- ⬜ Hook `pre-commit` con lint + typecheck (`Q4`)
- ⬜ Dependabot y CodeQL (`Q5`)
- ⬜ CI que aplique migraciones y pase `supabase db lint` (`Q6`)
- ⬜ Decidir sobre `mockup.html`: crearlo o retirar las 7 referencias y arreglar `/atenea-design-check` (`Q7`)
- ⬜ Poner al día `README.md` (fases, demo, capturas, stack) y sustituir los `TU_USUARIO` (`Q7`)
- ⬜ Poner al día `ARCHITECTURE.md` y `DEPLOYMENT.md` (`Q7`)

---

## 💡 Ideas para el futuro (sin fase asignada)

- 🤖 Sugerencia automática de categoría/etiquetas con IA al guardar
- 🔗 Detección de webs relacionadas
- 📊 Estadísticas de uso (webs más visitadas, categorías más llenas)
- 👥 Colecciones **colaborativas** (edición a varias manos) — la parte de solo
  lectura ya está planificada en la Fase 13 (`P1`)
- 📱 **App móvil nativa** — ya no es una idea suelta: la Fase 12 construye su
  base y `AUDIT.md` (bloque `M`) fija la arquitectura. Falta decidir la
  tecnología de cliente cuando llegue el momento
- 🔖 Sincronización con marcadores del navegador en tiempo real

---

<div align="center">

¿Tienes una idea para el roadmap? [Abre un issue](https://github.com/TU_USUARIO/atenea/issues) 💬

</div>