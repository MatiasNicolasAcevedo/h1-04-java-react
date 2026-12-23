#!/usr/bin/env bash
# verify.sh — the single pass/fail gate: build + lint + tests for server and client.
# Usage: ./scripts/verify.sh [--server|--client]   (no argument = both; server and client also work)
# Output is short on purpose; full logs are kept in $LOG_DIR and printed only on failure.
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LOG_DIR="${VERIFY_LOG_DIR:-$ROOT/.verify-logs}"
TARGET="${1:-all}"
mkdir -p "$LOG_DIR" && LOG_DIR="$(cd "$LOG_DIR" && pwd)"  # absolute: the script cd's into each part

FAILED=0
SUMMARY_SERVER=""
SUMMARY_CLIENT=""

# run <label> <log-file> <command...>: runs quietly, returns the command's exit code.
run() {
  local label="$1" log="$2"; shift 2
  local start=$SECONDS
  if "$@" >"$log" 2>&1; then
    echo "  ✅ $label ($((SECONDS - start))s)"
    return 0
  fi
  echo "  ❌ $label ($((SECONDS - start))s) — excerpt of $log:"
  if grep -q '^\[ERROR\]' "$log"; then
    # Maven: keep the meaningful [ERROR] lines, drop the generic help footer.
    grep '^\[ERROR\]' "$log" \
      | grep -vE '^\[ERROR\] *$|Help 1|re-run|-e switch|-X switch|For more information|full stack trace|surefire-reports for the individual' \
      | cut -c1-220 | head -n 15 | sed 's/^/     │ /'
  else
    tail -n 25 "$log" | sed 's/^/     │ /'
  fi
  return 1
}

# hint <log-file>: prints the fix for the known environment problems, if the log shows one.
hint() {
  if grep -qE 'release version [0-9]+ not supported|invalid target release' "$1"; then
    echo "  💡 This JDK is too old: use Java 21 (sdk env install; see README → Prerrequisitos)."
  elif grep -q 'Could not find a valid Docker environment' "$1"; then
    echo "  💡 The tests need Docker running (they start their own PostgreSQL)."
  elif grep -qE 'Too Many Requests|status(Code| code)?:? 429' "$1"; then
    echo "  💡 A download was rate limited: retry later (see docs/SETUP.md → Claude Code en la nube)."
  fi
}

verify_server() {
  echo "server:"
  cd "$ROOT/server" || return 1
  local build="✅ build" tests marker="$LOG_DIR/.server-start"
  touch "$marker"
  # 'verify' compiles, runs the tests and (once configured) the coverage check.
  if run "mvnw clean verify" "$LOG_DIR/server.log" ./mvnw -B -q clean verify; then
    tests="✅ tests"
  else
    FAILED=1
    tests="❌ tests"
    hint "$LOG_DIR/server.log"
    # Fresh classes are the proof that it compiled: Maven can die before that (e.g. a failed download).
    if grep -q "COMPILATION ERROR" "$LOG_DIR/server.log" \
      || [ -z "$(find target/classes -name '*.class' -newer "$marker" -print -quit 2>/dev/null)" ]; then
      build="❌ build"; tests="⏭️ tests (not run)"
    fi
  fi
  # The XML reports, because the .txt ones leave out the @Nested classes.
  local reports=(target/surefire-reports/TEST-*.xml)
  if [ "$build" = "✅ build" ] && [ -e "${reports[0]}" ]; then
    local counts
    counts=$(awk '
      /<testcase / {r++} /<failure[ >]/ {f++} /<error[ >]/ {e++} /<skipped[ >\/]/ {s++}
      END {printf "%d run, %d failed, %d errors, %d skipped", r, f, e, s}' "${reports[@]}")
    tests="$tests ($counts)"
  fi
  local jdk
  jdk=$("${JAVA_HOME:+$JAVA_HOME/bin/}java" -version 2>&1 | sed -n 's/.*version "\([0-9]*\).*/\1/p' | head -n 1)
  SUMMARY_SERVER="server: $build $tests [JDK ${jdk:-not found}]"
}

verify_client() {
  echo "client:"
  cd "$ROOT/client" || return 1
  local deps lint test build
  if run "npm ci" "$LOG_DIR/client-install.log" npm ci --no-audit --no-fund; then deps="✅ deps"; else deps="❌ deps"; FAILED=1; fi
  if run "npm run lint" "$LOG_DIR/client-lint.log" npm run lint; then
    lint="✅ lint"
  else
    lint="❌ lint ($(grep -oE '[0-9]+ problems?' "$LOG_DIR/client-lint.log" | head -1))"
    FAILED=1
  fi
  if grep -q '"test:coverage"' package.json; then
    if run "npm run test:coverage" "$LOG_DIR/client-test.log" npm run test:coverage; then test="✅ tests"; else test="❌ tests"; FAILED=1; fi
  else
    test="⚠️ tests (no 'test:coverage' script yet)"
  fi
  # Only checks that it compiles: a build to publish needs the real URL (client/.env.production)
  if run "npm run build" "$LOG_DIR/client-build.log" env VITE_API_URL="${VITE_API_URL:-http://localhost:8080}" npm run build; then build="✅ build"; else build="❌ build"; FAILED=1; fi
  SUMMARY_CLIENT="client: $deps $lint $test $build"
}

case "$TARGET" in
  server|--server) verify_server ;;
  client|--client) verify_client ;;
  all) verify_server; verify_client ;;
  *) echo "usage: $0 [--server|--client]"; exit 2 ;;
esac

echo "────────"
[ -n "$SUMMARY_SERVER" ] && echo "$SUMMARY_SERVER"
[ -n "$SUMMARY_CLIENT" ] && echo "$SUMMARY_CLIENT"
echo "logs: $LOG_DIR"
if [ "$FAILED" -ne 0 ]; then echo "RESULT: ❌ FAIL"; exit 1; fi
echo "RESULT: ✅ PASS"
