#!/usr/bin/env bash
set -Eeuo pipefail

load_secret() {
  local variable="$1"
  local file_variable="${variable}_FILE"
  local current_value="${!variable:-}"
  local file_value="${!file_variable:-}"

  if [[ -n "$current_value" && -n "$file_value" ]]; then
    echo "ERROR: set either $variable or $file_variable, not both." >&2
    exit 1
  fi

  if [[ -n "$file_value" ]]; then
    if [[ ! -r "$file_value" ]]; then
      echo "ERROR: secret file for $variable is not readable: $file_value" >&2
      exit 1
    fi
    printf -v "$variable" '%s' "$(<"$file_value")"
    export "$variable"
  fi
}

require_secret() {
  local variable="$1"
  load_secret "$variable"
  if [[ -z "${!variable:-}" ]]; then
    echo "ERROR: $variable (or ${variable}_FILE) is required." >&2
    exit 1
  fi
}

for variable in \
  POSTGRES_ADMIN_PASSWORD \
  GIS_PASSWORD \
  GEONETWORK_DB_PASSWORD \
  GEOSERVER_ADMIN_PASSWORD; do
  require_secret "$variable"
done

export POSTGRES_USER="$POSTGRES_ADMIN_USER"
export POSTGRES_PASSWORD="$POSTGRES_ADMIN_PASSWORD"
export POSTGRES_DB="$POSTGRES_DEFAULT_DB"
export GEONETWORK_DB_NAME="${GEONETWORK_DB_NAME:-$GEONETWORK_DB}"
export GEONETWORK_DB_USERNAME="${GEONETWORK_DB_USERNAME:-$GEONETWORK_DB_USER}"

postgres_bin_dir="$(dirname "$(find /usr/lib/postgresql -path '*/bin/postgres' -print -quit)")"
if [[ ! -x "$postgres_bin_dir/postgres" ]]; then
  echo "ERROR: PostgreSQL binaries were not found." >&2
  exit 1
fi
export PATH="$postgres_bin_dir:$PATH"

install -d -m 0700 -o postgres -g postgres "$PGDATA"
install -d -m 0775 -o postgres -g postgres /run/postgresql

if [[ ! -s "$PGDATA/PG_VERSION" ]]; then
  password_file="$(mktemp)"
  trap 'rm -f "$password_file"' EXIT
  chmod 0600 "$password_file"
  printf '%s\n' "$POSTGRES_ADMIN_PASSWORD" > "$password_file"
  chown postgres:postgres "$password_file"

  runuser -u postgres -- initdb \
    --pgdata="$PGDATA" \
    --username="$POSTGRES_ADMIN_USER" \
    --pwfile="$password_file" \
    --auth-local=trust \
    --auth-host=scram-sha-256

  rm -f "$password_file"
  trap - EXIT

  {
    echo "listen_addresses = '*'"
    echo "password_encryption = 'scram-sha-256'"
  } >> "$PGDATA/postgresql.conf"
fi

runuser -u postgres -- pg_ctl \
  --pgdata="$PGDATA" \
  --options="-c listen_addresses=127.0.0.1" \
  --wait start

stop_bootstrap_postgres() {
  runuser -u postgres -- pg_ctl --pgdata="$PGDATA" --mode=fast --wait stop >/dev/null 2>&1 || true
}
trap stop_bootstrap_postgres EXIT

if ! psql --username "$POSTGRES_ADMIN_USER" --dbname "$POSTGRES_DEFAULT_DB" --command "SELECT 1" >/dev/null 2>&1; then
  createdb --username "$POSTGRES_ADMIN_USER" --owner "$POSTGRES_ADMIN_USER" "$POSTGRES_DEFAULT_DB"
fi

/opt/ide-supesp/init/10-create-databases.sh

# Keep database credentials synchronized when Portainer secrets are rotated.
psql --username "$POSTGRES_ADMIN_USER" --dbname "$POSTGRES_DEFAULT_DB" \
  --set=admin_role="$POSTGRES_ADMIN_USER" \
  --set=admin_password="$POSTGRES_ADMIN_PASSWORD" \
  --set=gis_role="$GIS_USER" \
  --set=gis_password="$GIS_PASSWORD" \
  --set=geonetwork_role="$GEONETWORK_DB_USER" \
  --set=geonetwork_password="$GEONETWORK_DB_PASSWORD" <<'SQL'
ALTER ROLE :"admin_role" PASSWORD :'admin_password';
ALTER ROLE :"gis_role" PASSWORD :'gis_password';
ALTER ROLE :"geonetwork_role" PASSWORD :'geonetwork_password';
SQL

stop_bootstrap_postgres
trap - EXIT

install -d -m 0750 -o elasticsearch-runtime -g elasticsearch-runtime \
  /usr/share/elasticsearch/data /usr/share/elasticsearch/logs

exec /usr/bin/supervisord --nodaemon --configuration /etc/supervisor/supervisord.conf

