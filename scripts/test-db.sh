#!/usr/bin/env bash
# Sobe um Postgres descartável para os testes (porta 5499) e cria o banco "clube". Idempotente.
set -euo pipefail
DIR="${TEST_PG_DIR:-/var/tmp/pgclube}"; PORT="${TEST_PG_PORT:-5499}"
BIN="$(dirname "$(command -v pg_ctl 2>/dev/null || ls -d /usr/lib/postgresql/*/bin/pg_ctl | sort -V | tail -1)")"
run() { if [ "$(id -u)" = 0 ]; then su postgres -c "$*"; else bash -c "$*"; fi; }
mkdir -p "$DIR"; [ "$(id -u)" = 0 ] && chown postgres "$DIR"
[ -f "$DIR/data/PG_VERSION" ] || run "$BIN/initdb -D $DIR/data -A trust >/dev/null"
run "$BIN/pg_ctl -D $DIR/data status >/dev/null" || run "$BIN/pg_ctl -D $DIR/data -o '-k $DIR -p $PORT -c listen_addresses=localhost' -l $DIR/log start >/dev/null"
for _ in $(seq 1 20); do run "psql -h localhost -p $PORT -Atc 'select 1' postgres >/dev/null 2>&1" && break; sleep 0.5; done
run "psql -h localhost -p $PORT -Atc \"select 1 from pg_database where datname='clube'\" postgres" | grep -q 1 || run "psql -h localhost -p $PORT -qc 'create database clube' postgres"
echo "postgres de teste pronto: postgres://postgres@localhost:$PORT/clube"
