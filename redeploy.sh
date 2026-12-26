#!/usr/bin/env bash
# Pulls the latest code and rebuilds the frontend container.
# BACKEND_URL (in .env next to compose.yaml) is written into the build: it is the backend as seen
# inside the "yapigo" network, e.g. http://yapi-go-be:8080, not the server's public address.
set -euo pipefail

cd "$(dirname "$0")"

# Bash reads a script as it runs, so after the pull the rest would still come from the old copy:
# pull first, then start the updated script.
if [ "${1:-}" != "--pulled" ]; then
  git pull --ff-only
  exec bash "./$(basename "$0")" --pulled
fi

readonly NETWORK=yapigo
readonly DEFAULT_BACKEND_URL=http://yapi-go-be:8080

load_env() {
  if [ -f .env ]; then
    set -a
    . ./.env
    set +a
  fi
}

# Any HTTP answer (401 without a session) means the backend is reachable; a timeout means it isn't.
check_backend() {
  local url="${BACKEND_URL:-$DEFAULT_BACKEND_URL}/auth/me"
  local output
  output="$(docker compose exec -T yapi-go-fe wget -S -O /dev/null --timeout=5 "$url" 2>&1 || true)"

  if grep -q "HTTP/" <<<"$output"; then
    echo "Backend reachable at $url"
  else
    echo "WARNING: the frontend can't reach the backend at $url" >&2
    echo "Is the backend container up and in the \"$NETWORK\" network as yapi-go-be?" >&2
  fi
}

load_env
docker network inspect "$NETWORK" >/dev/null 2>&1 || docker network create "$NETWORK"
docker compose up -d --build --remove-orphans yapi-go-fe
docker image prune -f
docker compose ps yapi-go-fe
check_backend
