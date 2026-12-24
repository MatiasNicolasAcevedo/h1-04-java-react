#!/usr/bin/env bash
# Starts everything in one container: PostgreSQL, the server and nginx. If one stops, the container stops.
# What has to survive is in /data: mount a volume there. With DB_URL set, it uses that database instead of its own.
set -euo pipefail

if [ -z "${SEED_DEFAULT_PASSWORD:-}" ]; then
  echo "❌ SEED_DEFAULT_PASSWORD is missing: the password of the example users. See docs/DEPLOY.md" >&2
  exit 1
fi

PIDS=()
stop() {
  trap - EXIT INT TERM
  # The database last, so the server can finish what it was saving
  for ((i = ${#PIDS[@]} - 1; i >= 0; i--)); do
    kill -TERM "${PIDS[$i]}" 2>/dev/null || true
    wait "${PIDS[$i]}" 2>/dev/null || true
  done
}
trap stop EXIT
trap 'exit 143' INT TERM

mkdir -p /data

if [ -z "${DB_URL:-}" ]; then
  PG=/usr/lib/postgresql/16/bin
  install -d -o postgres -g postgres /run/postgresql
  # Without a password, because it is reachable only from inside the container
  if [ ! -s /data/postgres/PG_VERSION ]; then
    # In another folder until it is complete: if it is cut off halfway, the next start begins again
    rm -rf /data/postgres.new
    install -d -o postgres -g postgres -m 700 /data/postgres.new
    runuser -u postgres -- "$PG/initdb" -D /data/postgres.new -U justina -E UTF8 --locale=C.UTF-8 --auth=trust >/dev/null
    mv -T /data/postgres.new /data/postgres
  fi
  setpriv --reuid=postgres --regid=postgres --init-groups \
    "$PG/postgres" -D /data/postgres -c listen_addresses=localhost &
  PIDS+=($!)
  export DB_URL=jdbc:postgresql://localhost:5432/postgres DB_USER=justina DB_PASSWORD=justina
  until "$PG/pg_isready" -q -h localhost -U justina -d postgres; do
    kill -0 "${PIDS[0]}" 2>/dev/null || { echo "❌ PostgreSQL did not start" >&2; exit 1; }
    sleep 1
  done
fi

# The key that signs the sessions: created once, and kept with the data
if [ -z "${SECRET:-}" ]; then
  if [ ! -s /data/secret ]; then (umask 077 && head -c 48 /dev/urandom | base64 | tr -d '\n' >/data/secret); fi
  SECRET="$(cat /data/secret)"
  export SECRET
fi

export DB_DDL_AUTO="${DB_DDL_AUTO:-update}"
SERVER_PORT=8081 setpriv --reuid=nobody --regid=nogroup --clear-groups java -jar /app/app.jar &
PIDS+=($!)

export API_UPSTREAM=localhost:8081
# shellcheck disable=SC2016
envsubst '${PORT} ${API_UPSTREAM}' </etc/justina/nginx.conf.template >/etc/nginx/conf.d/default.conf
nginx -g 'daemon off;' &
PIDS+=($!)

wait -n || true
echo "❌ One of the processes stopped: stopping the container" >&2
exit 1
