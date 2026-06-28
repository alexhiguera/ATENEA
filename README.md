<div align="center">

# 🏛️ ATENEA

### Tu biblioteca personal de webs y herramientas

**Guarda, organiza y encuentra cualquier sitio web en segundos.**
Un gestor de marcadores moderno, visual y de código abierto — pensado para que nunca vuelvas a perder esa herramienta que descubriste hace tres meses.

[![License: MIT](https://img.shields.io/badge/License-MIT-9fef00.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres-3ecf8e)](https://supabase.com/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-2ee6d6.svg)](#-cómo-contribuir)
[![Stars](https://img.shields.io/github/stars/TU_USUARIO/atenea?style=social)](https://github.com/TU_USUARIO/atenea)

[Demo en vivo](#) · [Capturas](#-capturas) · [Instalación](#-instalación) · [Roadmap](./ROADMAP.md)

</div>

---

## 🤔 ¿Qué es ATENEA?

¿Cuántas veces has encontrado una web o herramienta increíble, has pensado "esto me va a servir" y al cabo de unas semanas no recuerdas ni cómo se llamaba? Los marcadores del navegador se convierten en un cajón de sastre imposible de buscar, y las pestañas abiertas acaban desapareciendo.

**ATENEA es tu segunda memoria para internet.** Una biblioteca personal donde guardas cualquier web con su imagen de portada, su descripción y tus propias etiquetas, para encontrarla al instante cuando la necesites.

Pega un enlace y ATENEA hace el resto: extrae automáticamente el **título**, una **descripción**, el **icono** y una **vista previa** del sitio. Tú solo decides en qué categoría va y, si quieres, le añades una nota o unas etiquetas. Listo.

> 💡 **Para cualquiera, no solo para programadores.** Si sabes copiar y pegar un enlace, sabes usar ATENEA.

---

## ✨ Qué puedes hacer

- 🔗 **Guardar webs en un segundo** — pega la URL y la información se rellena sola.
- 🖼️ **Ver antes de entrar** — cada web se muestra como una tarjeta con su imagen de portada, igual que un resultado de Google pero visual.
- 🗂️ **Organizar a tu manera** — crea categorías personalizadas con colores y añade etiquetas para agrupar lo que quieras.
- 🔍 **Encontrar al instante** — busca por nombre, dirección, descripción o etiqueta mientras escribes. Sin esperas.
- 🔄 **Dos formas de verlo** — vista de tarjetas para explorar visualmente o vista de lista para escanear muchas webs de un vistazo.
- 📝 **Añadir tus notas** — apunta por qué guardaste cada web o cómo la usaste. La descripción dice *qué es*; tu nota dice *por qué te importa*.
- 🌙 **Diseño oscuro y cuidado** — una interfaz elegante inspirada en las mejores plataformas técnicas, cómoda para la vista.
- 🔒 **Tus datos son tuyos** — código abierto y opción de instalarlo en tu propio servidor.

---

## 📸 Capturas

> _Añade aquí tus capturas de pantalla. Una imagen vende más que mil líneas de README._

| Vista de tarjetas | Vista de lista |
|:---:|:---:|
| _(captura)_ | _(captura)_ |

---

## 🚀 Por qué ATENEA y no otra cosa

| | Marcadores del navegador | Apps de notas | **ATENEA** |
|---|:---:|:---:|:---:|
| Vista previa visual | ❌ | ❌ | ✅ |
| Búsqueda real | ⚠️ Limitada | ✅ | ✅ |
| Categorías + etiquetas | ⚠️ Solo carpetas | ⚠️ | ✅ |
| Información automática | ❌ | ❌ | ✅ |
| Código abierto y gratis | — | ⚠️ | ✅ |
| Tú controlas tus datos | ❌ | ❌ | ✅ |

---

## 🛠️ Tecnología

ATENEA está construida con herramientas modernas, rápidas y de código abierto:

- ⚡ **[Next.js 15](https://nextjs.org/)** — framework de React para una experiencia rápida y fluida.
- 🗄️ **[Supabase](https://supabase.com/)** — base de datos PostgreSQL y autenticación.
- 🎨 **[Tailwind CSS](https://tailwindcss.com/)** + **[shadcn/ui](https://ui.shadcn.com/)** — interfaz cuidada y accesible.
- 🔍 **[Microlink](https://microlink.io/)** — extracción automática de metadatos y previews.
- 📘 **TypeScript** — código robusto y mantenible.

---

## 📦 Instalación

> Necesitas [Node.js 18+](https://nodejs.org/) y una cuenta gratuita en [Supabase](https://supabase.com/).

```bash
# 1. Clona el repositorio
git clone https://github.com/TU_USUARIO/atenea.git
cd atenea

# 2. Instala las dependencias
npm install

# 3. Configura tus variables de entorno
cp .env.example .env.local
# Abre .env.local y añade tus claves de Supabase

# 4. Arranca el servidor de desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) y empieza a guardar webs. 🎉

<details>
<summary>📋 Variables de entorno necesarias</summary>

```env
NEXT_PUBLIC_SUPABASE_URL=tu-url-de-supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-clave-anon
```

</details>

---

## 🗺️ Roadmap

ATENEA está en desarrollo activo. Algunas funcionalidades que llegarán:

- ✅ Guardado con extracción automática de metadatos
- ✅ Categorías personalizables y etiquetas
- ✅ Búsqueda instantánea + vistas tarjeta/lista
- 🔜 Detección de enlaces duplicados
- 🔜 Importar/exportar marcadores del navegador
- 🔜 Comprobación automática de enlaces rotos
- 🔜 Atajos de teclado (`Cmd+K`)
- 🔜 Extensión de navegador "Guardar en ATENEA"

Consulta el [ROADMAP completo](./ROADMAP.md) para ver todas las fases.

---

## 🤝 Cómo contribuir

¡Las contribuciones son bienvenidas y muy apreciadas! 🙌

1. Haz un fork del proyecto
2. Crea una rama para tu funcionalidad (`git checkout -b feature/mi-mejora`)
3. Haz commit de tus cambios (`git commit -m 'Añade mi mejora'`)
4. Sube la rama (`git push origin feature/mi-mejora`)
5. Abre un Pull Request

¿Tienes una idea o has encontrado un fallo? [Abre un issue](https://github.com/TU_USUARIO/atenea/issues) — toda ayuda suma.

---

## ⭐ Apoya el proyecto

Si ATENEA te resulta útil, **dale una estrella ⭐ en GitHub**. Es gratis, lleva un segundo y ayuda muchísimo a que más gente la descubra.

---

## 📄 Licencia

Distribuido bajo la licencia MIT. Consulta [`LICENSE`](./LICENSE) para más información.

---

<div align="center">

**Hecho con 💚 y mucho café.**

Si has llegado hasta aquí, ya sabes qué hacer con ese botón de ⭐

</div>