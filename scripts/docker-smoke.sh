#!/usr/bin/env bash
# docker-smoke.sh — checks the two ways to deploy the app (docs/DEPLOY.md): one container, and separate ones.
# In each: the page and the API answer in one address, and a change survives a restart. Removes what it created.
# Usage: ./scripts/docker-smoke.sh [--no-build]   --no-build: use the images that are already built
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."
PORT=18080
URL="http://localhost:$PORT"
export WEB_PORT=$PORT SEED_DEFAULT_PASSWORD='SmokeTest1@' DB_PASSWORD=smoke-test
SECRET="$(head -c 48 /dev/urandom | base64 | tr -d '\n')"
export SECRET
COMPOSE=(docker compose -p justina-smoke -f deploy/docker-compose.yml)

cleanup() {
  docker rm -fv justina-smoke >/dev/null 2>&1 || true
  docker volume rm justina-smoke-data >/dev/null 2>&1 || true
  "${COMPOSE[@]}" down -v >/dev/null 2>&1 || true
}
trap cleanup EXIT
cleanup

login() { # login <email>: prints the token, or fails
  curl -fsS -X POST "$URL/v1/api/auth/login" -H 'Content-Type: application/json' -H "Origin: https://any-domain.example" \
    -d "{\"email\":\"$1\",\"password\":\"$SEED_DEFAULT_PASSWORD\"}" 2>/dev/null | sed -n 's/.*"token":"\([^"]*\)".*/\1/p' | grep .
}
wait_for_login() {
  for _ in $(seq 120); do login "$1" >/dev/null && return; sleep 1; done
  echo "❌ $1 could not log in"; return 1
}
check() { # check <name> <restart command...>
  local name="$1" token admin; shift
  wait_for_login juan@patient.com
  curl -fsS "$URL/patient" | grep -q '<div id="root">' || { echo "❌ $name: the page does not load"; return 1; }
  token="$(login juan@patient.com)"
  admin="$(login admin1@admin.com)"
  api() { curl -fsS "$URL/v1/api/$1" -H "Authorization: Bearer $admin" -H 'Content-Type: application/json' "${@:2}"; }
  # An example user that is deleted must stay deleted
  local id
  id="$(api users/getAllUsers | jq '.users[] | select(.email == "admin5@admin.com") | .id')"
  api "users/deleteUser/$id" -X DELETE >/dev/null

  "$@" >/dev/null 2>&1
  wait_for_login juan@patient.com
  if login admin5@admin.com >/dev/null; then echo "❌ $name: the restart undid a change"; return 1; fi
  curl -fsS -o /dev/null "$URL/v1/api/doctors/getAllDoctors" -H "Authorization: Bearer $token" \
    || { echo "❌ $name: the restart closed the sessions"; return 1; }
  echo "✅ $name"
}

command -v jq >/dev/null || { echo "❌ Missing 'jq'"; exit 1; }
if [ "${1:-}" != "--no-build" ]; then
  docker build -q -t justina . >/dev/null
  "${COMPOSE[@]}" build -q
fi

docker run -d --name justina-smoke -p "$PORT:8080" -v justina-smoke-data:/data -e SEED_DEFAULT_PASSWORD justina >/dev/null
check "One container" docker restart justina-smoke
docker rm -fv justina-smoke >/dev/null

"${COMPOSE[@]}" up -d --no-build >/dev/null 2>&1
check "Separate containers" "${COMPOSE[@]}" restart
