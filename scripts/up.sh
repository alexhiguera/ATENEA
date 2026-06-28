#!/usr/bin/env bash
# ============================================================================
# ATENEA — `npm run up`
# ----------------------------------------------------------------------------
# 1. Detiene y elimina los contenedores de ESTE proyecto (Supabase local).
# 2. Levanta el stack local de Supabase (Postgres + Auth + Studio + Storage).
# 3. Arranca el servidor de desarrollo de Next.js.
#
# Nota de arquitectura: el stack local lo gestiona la CLI de Supabase, que a
# su vez orquesta su propio Docker Compose internamente (eligiendo `docker
# compose` v2 o `docker-compose` v1 según el sistema). Por eso aquí no
# escribimos un docker-compose.yml a mano. Ver docs/DEPLOYMENT.md.
# ============================================================================
set -euo pipefail

# Movernos a la raíz del proyecto (carpeta padre de scripts/).
cd "$(dirname "$0")/.."

# Colores para los mensajes (se desactivan si no hay TTY).
if [ -t 1 ]; then
  NEON='\033[1;32m'; DIM='\033[2m'; ROSE='\033[1;31m'; RESET='\033[0m'
else
  NEON=''; DIM=''; ROSE=''; RESET=''
fi
log()  { printf "${NEON}▸${RESET} %s\n" "$1"; }
warn() { printf "${ROSE}✗${RESET} %s\n" "$1" >&2; }

# --- 0. Comprobar que Docker está disponible y corriendo -------------------
if ! command -v docker >/dev/null 2>&1; then
  warn "Docker no está instalado. Instálalo: https://docs.docker.com/get-docker/"
  exit 1
fi
if ! docker info >/dev/null 2>&1; then
  warn "El demonio de Docker no está corriendo. Arranca Docker Desktop e inténtalo de nuevo."
  exit 1
fi

# Atajo a la CLI de Supabase pineada en devDependencies.
SUPABASE="npx --no-install supabase"

# --- 1. Eliminar contenedores previos de ESTE proyecto ---------------------
log "Deteniendo y eliminando contenedores de Supabase de este proyecto…"
# `supabase stop` solo afecta a los contenedores de este proyecto (prefijo
# derivado de supabase/config.toml), nunca a otros contenedores del sistema.
$SUPABASE stop --no-backup >/dev/null 2>&1 || true

# --- 2. Levantar el stack local -------------------------------------------
log "Levantando Supabase local…"
$SUPABASE start

# Recordatorio de claves por si difieren de las de .env.local.
printf "${DIM}  (si las claves cambian, sincroniza .env.local con 'npx supabase status')${RESET}\n"

# --- 3. Servidor de desarrollo --------------------------------------------
log "Arrancando Next.js (npm run dev)…"
exec npm run dev
