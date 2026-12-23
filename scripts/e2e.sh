#!/usr/bin/env bash
# e2e.sh — starts the full app (scripts/dev.sh), runs the Playwright tests in e2e/ and stops everything.
# Usage: ./scripts/e2e.sh [playwright test options]   e.g. ./scripts/e2e.sh --project=mobile
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LOG_DIR="$ROOT/.dev-logs"
mkdir -p "$LOG_DIR"

# An app that is already running could have other code or data: never test against it.
for url in http://localhost:8080 http://localhost:5173; do
  code=0
  curl -s -o /dev/null --max-time 5 "$url" || code=$?
  if [ "$code" -ne 7 ]; then # 7 = connection refused, the port is free
    echo "❌ Something is already running on $url. Stop it (e.g. Ctrl+C in ./scripts/dev.sh) and retry."; exit 1
  fi
done

# Always the example configuration: exported variables win over server/.env and client/.env.
set -a
# shellcheck disable=SC1091
. "$ROOT/server/.env.example"
# shellcheck disable=SC1091
. "$ROOT/client/.env.example"
set +a
export E2E_PASSWORD="$SEED_DEFAULT_PASSWORD"

# A time zone where it is 3 AM now, for the server and the browser: every hour of today can still be booked.
OFFSET=$((3 - 10#$(date -u +%H)))
if [ "$OFFSET" -lt -12 ]; then OFFSET=$((OFFSET + 24)); fi
if [ "$OFFSET" -gt 0 ]; then APP_TIME_ZONE="Etc/GMT-$OFFSET"; else APP_TIME_ZONE="Etc/GMT+$((-OFFSET))"; fi # The sign is the other way around
export APP_TIME_ZONE

# 1. Test dependencies
cd "$ROOT/e2e"
echo "Installing test dependencies..."
npm ci --no-audit --no-fund --silent
if ! node -e "process.exit(require('fs').existsSync(require('@playwright/test').chromium.executablePath()) ? 0 : 1)"; then
  # On CI (a clean Linux) it also installs the system libraries Chromium needs.
  npx playwright install ${CI:+--with-deps} chromium
fi

# 2. App
DEV_PID=""
cleanup() {
  if [ -n "$DEV_PID" ]; then kill "$DEV_PID" 2>/dev/null || true; wait "$DEV_PID" 2>/dev/null || true; fi
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

echo "Starting the app (log: .dev-logs/e2e-app.log)..."
"$ROOT/scripts/dev.sh" >"$LOG_DIR/e2e-app.log" 2>&1 &
DEV_PID=$!

can_login() {
  curl -fsS -o /dev/null -X POST http://localhost:8080/v1/api/auth/login \
    -H 'Content-Type: application/json' -d "{\"email\":\"$1\",\"password\":\"$E2E_PASSWORD\"}" 2>/dev/null
}
# The API answers before the example users are loaded, so wait until all three can log in.
app_ready() {
  curl -fsS -o /dev/null http://localhost:5173 2>/dev/null \
    && can_login admin1@admin.com && can_login doctor1@doctor.com && can_login juan@patient.com
}
DEADLINE=$((SECONDS + 300))
until app_ready; do
  if ! kill -0 "$DEV_PID" 2>/dev/null || [ "$SECONDS" -ge "$DEADLINE" ]; then
    echo "❌ The app did not start. Last lines of .dev-logs/e2e-app.log:"; tail -n 40 "$LOG_DIR/e2e-app.log"; exit 1
  fi
  sleep 1
done
echo "✅ App ready"

# 3. Tests (report: e2e/playwright-report/)
npx playwright test "$@"
