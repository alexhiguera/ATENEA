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
- ⬜ Primer deploy en Vercel (pendiente: requiere cuenta del usuario; ver `docs/DEPLOYMENT.md`)

**Entregable:** app desplegable, con diseño base y BD conectada. _(Deploy en Vercel pendiente de la cuenta del usuario.)_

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
- ⬜ Comprobación de enlaces rotos (cron + badge LIVE/DOWN) _(**aplazado al deploy**: el cron necesita despliegue)_
- ✅ Atajos de teclado (`Cmd+K` buscar, `N` nueva entrada)
- ⬜ Caché de screenshots en Supabase Storage _(**aplazado al deploy**: beneficio principalmente en producción)_

**Entregable:** app robusta y cómoda para uso diario real. _(Enlaces rotos y caché de screenshots se retoman junto al primer deploy en Vercel.)_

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

## 💡 Ideas para el futuro (sin fase asignada)

- 🤖 Sugerencia automática de categoría/etiquetas con IA al guardar
- 🔗 Detección de webs relacionadas
- 📊 Estadísticas de uso (webs más visitadas, categorías más llenas)
- 👥 Colecciones compartidas / colaborativas
- 📱 App móvil nativa
- 🔖 Sincronización con marcadores del navegador en tiempo real

---

<div align="center">

¿Tienes una idea para el roadmap? [Abre un issue](https://github.com/TU_USUARIO/atenea/issues) 💬

</div>