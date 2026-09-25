#!/usr/bin/env bash
set -Eeuo pipefail

postgres_bin="$(find /usr/lib/postgresql -path '*/bin/postgres' -print -quit)"
if [[ ! -x "$postgres_bin" ]]; then
  echo "ERROR: PostgreSQL server binary was not found." >&2
  exit 1
fi

exec runuser -u postgres -- "$postgres_bin" -D "$PGDATA"

