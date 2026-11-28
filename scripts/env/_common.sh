#!/usr/bin/env bash
# Shared helpers for scripts/env/*.sh — source, do not execute.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"

COMPOSE=(docker compose)
COMPOSE_LOCAL=(docker compose -f docker-compose.yml -f docker-compose.local.yml)
COMPOSE_EDGE=(docker compose -f docker-compose.yml -f docker-compose.edge.yml)

# Prefer whichever postgres stack is already up (edge on VPS, local for prod-local).
use_running_compose() {
  if [[ -f docker-compose.edge.yml ]] \
    && docker compose -f docker-compose.yml -f docker-compose.edge.yml ps -q postgres 2>/dev/null | grep -q .; then
    COMPOSE=( "${COMPOSE_EDGE[@]}" )
  elif [[ -f docker-compose.local.yml ]] \
    && docker compose -f docker-compose.yml -f docker-compose.local.yml ps -q postgres 2>/dev/null | grep -q .; then
    COMPOSE=( "${COMPOSE_LOCAL[@]}" )
  fi
}

require_env() {
  if [[ ! -f .env ]]; then
    echo "error: copy .env.example → .env" >&2
    exit 1
  fi
  if [[ -f .env.local ]]; then
    echo "error: .env.local found — remove it; this project uses .env only" >&2
    exit 1
  fi
}

# Read one key from .env (disk). No export into the shell environment.
envfile_get() {
  local key=$1
  local line
  line="$(grep -E "^${key}=" .env | tail -n1 || true)"
  if [[ -z "$line" ]]; then
    printf '%s' ""
    return 0
  fi
  printf '%s' "${line#"${key}="}"
}

envfile_require() {
  local key=$1
  local value
  value="$(envfile_get "$key")"
  if [[ -z "$value" ]]; then
    echo "error: set ${key} in .env" >&2
    exit 1
  fi
  printf '%s' "$value"
}

require_docker() {
  if ! command -v docker >/dev/null 2>&1; then
    echo "error: docker not found" >&2
    exit 1
  fi
}

# Shared VPS dump root: ~/sir-backups/<product>/ (sibling of ~/sir-relay, ~/sir-learn).
default_backup_dir() {
  local product=${1:?product}
  printf '%s' "${HOME}/sir-backups/${product}"
}

wait_postgres_compose() {
  local -a cmd=( "${COMPOSE[@]}" )
  if [[ $# -gt 0 ]]; then
    cmd=( "$@" )
  fi
  "${cmd[@]}" up -d postgres
  local tries=0
  until "${cmd[@]}" exec -T postgres pg_isready -U sirrelay -d sirrelay >/dev/null 2>&1; do
    tries=$((tries + 1))
    if [[ $tries -gt 30 ]]; then
      echo "error: postgres not ready after 30s" >&2
      exit 1
    fi
    sleep 1
  done
}

# Extra DB for Umami on the same Postgres (idempotent). Pass compose argv, e.g. ensure_umami_database "${COMPOSE[@]}".
# CREATE via \gexec only when missing — no stdout parsing (compose/psql capture is flaky under pipefail).
ensure_umami_database() {
  local -a cmd=( "$@" )
  if [[ ${#cmd[@]} -eq 0 ]]; then
    cmd=( "${COMPOSE[@]}" )
  fi
  echo "→ ensure database umami"
  "${cmd[@]}" exec -T postgres \
    psql -U sirrelay -d postgres -v ON_ERROR_STOP=1 -q \
    -c "SELECT format('CREATE DATABASE %I OWNER %I', 'umami', 'sirrelay') WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'umami')" \
    -c '\gexec'
}

prisma_migrate_deploy_docker() {
  local password=$1
  local network
  network="$(
    docker compose ps -q postgres 2>/dev/null | head -1 \
      | xargs -r docker inspect -f '{{range $k, $v := .NetworkSettings.Networks}}{{$k}}{{end}}'
  )"
  if [[ -z "$network" ]]; then
    echo "error: postgres container network not found — is postgres running?" >&2
    exit 1
  fi
  docker run --rm \
    --network "$network" \
    -v "$ROOT/prisma:/prisma" \
    -w /prisma \
    -e DATABASE_URL="postgresql://sirrelay:${password}@postgres:5432/sirrelay" \
    node:20-bookworm-slim \
    bash -c "npm install prisma@6.19.3 && npx prisma migrate deploy"
}
