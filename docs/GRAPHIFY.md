# 🕸️ GRAPHIFY

ATENEA usa **Graphify** para mantener un mapa navegable del proyecto (grafo de
conocimiento) que permite entender el código y responder preguntas sobre él
**consumiendo muchos menos tokens** que leer los archivos completos.

> **Regla para Claude / colaboradores IA:** ante cualquier pregunta sobre el
> código o su arquitectura, **consulta primero el grafo de Graphify**
> (`graphify query "…"`) y solo abre los archivos completos si necesitas
> profundizar. Ver [CLAUDE.md](../CLAUDE.md).

---

## 📂 Dónde vive el grafo

- Salida en `graphify-out/` (incluye `graph.json`, informe y HTML).
- **No se versiona** (está en `.gitignore`): se regenera localmente.

---

## 🔄 Cómo se mantiene actualizado

### Automático — git hook `post-commit`

El hook `.githooks/post-commit` ejecuta una actualización **incremental** del
grafo tras cada commit (solo re-procesa los archivos nuevos, borrados o
modificados). Se activa solo con:

```bash
git config core.hooksPath .githooks
```

…lo que hace automáticamente `npm run prepare` (se dispara tras `npm install`).
Si Graphify no está instalado, el hook no hace nada y **no rompe el commit**.

### Manual

```bash
npm run graph          # regenera el grafo completo (sin HTML)
npm run graph:update   # actualización incremental (solo lo cambiado)
```

O directamente con la skill: `/graphify` (completo) o `/graphify . --update`.

---

## 🔎 Consultar el grafo

```bash
graphify query "¿cómo se conecta la app con Supabase?"
graphify path "Sidebar" "Supabase"      # camino más corto entre dos nodos
graphify explain "fetch-meta"           # explicación en lenguaje natural
```

---

## ⚙️ Instalación y requisitos

Graphify es una herramienta externa (no una dependencia npm). Si no está
instalada, consulta su documentación; la integración del proyecto está pensada
para **degradar con elegancia**: sin Graphify, el hook y los scripts no fallan,
simplemente no actualizan el mapa.

> **Requiere una clave de API de LLM** para la extracción. Exporta una de:
> `GEMINI_API_KEY` / `GOOGLE_API_KEY`, `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`,
> `MOONSHOT_API_KEY` o `DEEPSEEK_API_KEY` (o pasa `--backend`). Sin clave,
> `graphify` aborta con un aviso y el grafo no se genera (el commit no se ve
> afectado). El grafo inicial se generará la primera vez que ejecutes
> `npm run graph` con la clave definida.
