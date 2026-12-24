#!/usr/bin/env bash
# dev.sh — starts the full local environment: PostgreSQL (Docker), server (8080) and client (5173).
# Does exactly what the README "Paso a paso" describes. Stop everything with Ctrl+C.
# Usage: ./scripts/dev.sh          start everything
#        ./scripts/dev.sh --down   stop the database (and the app, if it runs in containers); data is kept
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LOG_DIR="$ROOT/.dev-logs"
mkdir -p "$LOG_DIR"

need() { command -v "$1" >/dev/null 2>&1 || { echo "❌ Missing '$1'. See README → Prerrequisitos."; exit 1; }; }
case "${1:-}" in
  "") ;;
  --down) need docker; cd "$ROOT" && exec docker compose --profile app down ;;
  *) echo "usage: $0 [--down]"; exit 2 ;;
esac
need docker; need java; need node; need npm; need curl

# With another app on these ports, "ready" would be about that one, and this server would still
# recreate the shared database before failing.
for url in http://localhost:8080 http://localhost:5173; do
  code=0
  curl -s -o /dev/null --max-time 5 "$url" || code=$?
  if [ "$code" -ne 7 ]; then # 7 = connection refused, the port is free
    echo "❌ Something is already running on $url. Stop it: Ctrl+C in the other dev.sh, or ./scripts/dev.sh --down for the app in containers"; exit 1
  fi
done

# wait_for <url> <seconds> <name> <log>: also gives up if the last started process ends
wait_for() {
  local url="$1" timeout="$2" name="$3" log="$4"
  for _ in $(seq 1 "$timeout"); do
    if curl -fsS -o /dev/null "$url" 2>/dev/null; then echo "✅ $name ready"; return 0; fi
    kill -0 "${PIDS[${#PIDS[@]}-1]}" 2>/dev/null || break
    sleep 1
  done
  echo "❌ $name did not start. Last lines of $log:"; tail -n 30 "$log"; exit 1
}

PIDS=()
# Kill a process and all its descendants (mvnw forks the app JVM, npm forks vite).
kill_tree() {
  local child
  for child in $(pgrep -P "$1" 2>/dev/null); do kill_tree "$child"; done
  kill "$1" 2>/dev/null || true
}
cleanup() {
  trap - EXIT INT TERM
  echo; echo "Stopping server and client..."
  for pid in ${PIDS[@]+"${PIDS[@]}"}; do kill_tree "$pid"; done
  (cd "$ROOT" && docker compose stop db mail >/dev/null 2>&1) || true
  echo "Stopped. Data is kept in the Docker volume; remove it with: docker compose down -v"
}
trap cleanup EXIT
trap 'exit 130' INT   # exit, so that stopping during start-up does not keep waiting
trap 'exit 143' TERM

# 1. Environment file (never overwrite an existing one)
if [ ! -f "$ROOT/server/.env" ]; then
  cp "$ROOT/server/.env.example" "$ROOT/server/.env"
  echo "Created server/.env from server/.env.example"
fi
if [ -f "$ROOT/client/.env.example" ] && [ ! -f "$ROOT/client/.env" ]; then
  cp "$ROOT/client/.env.example" "$ROOT/client/.env"
  echo "Created client/.env from client/.env.example"
fi

# 2. Database
echo "Starting PostgreSQL..."
(cd "$ROOT" && docker compose up -d --wait db)
echo "✅ PostgreSQL ready on localhost:5432"
# Without it the app works, but the password of a new account reaches nobody
(cd "$ROOT" && docker compose up -d mail) || echo "⚠️  The local mailbox did not start: new accounts will not get their password"

# 3. Server (loads server/.env; see docs/SETUP.md → Variables)
echo "Starting server (log: .dev-logs/server.log)..."
(cd "$ROOT/server" && exec ./mvnw -q -B spring-boot:run) >"$LOG_DIR/server.log" 2>&1 &
PIDS+=($!)
wait_for "http://localhost:8080/v1/api/render/health" 180 "Server" "$LOG_DIR/server.log"

# 4. Client
cd "$ROOT/client"
if [ ! -d node_modules ]; then echo "Installing client dependencies..."; npm ci --no-audit --no-fund >"$LOG_DIR/npm-ci.log" 2>&1; fi
echo "Starting client (log: .dev-logs/client.log)..."
npm run dev -- --port 5173 --strictPort >"$LOG_DIR/client.log" 2>&1 &
PIDS+=($!)
wait_for "http://localhost:5173" 60 "Client" "$LOG_DIR/client.log"

cat <<'EOF'

──────────────────────────────────────────────
 Justina.io running locally
   App (client):  http://localhost:5173
   API health:    http://localhost:8080/v1/api/render/health
   Emails sent:   http://localhost:8025
   Swagger UI:    http://localhost:8080/swagger-ui/index.html
   Demo user:     doctor1@doctor.com (password: SEED_DEFAULT_PASSWORD in server/.env)
   More users:    README → "Iniciar sesión"
 Press Ctrl+C to stop.
──────────────────────────────────────────────
EOF
wait
