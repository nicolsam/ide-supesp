#!/usr/bin/env bash
set -euo pipefail

create_role() {
  local role="$1"
  local password="$2"

  if [[ "$(psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --tuples-only --no-align -v role="$role" <<'SQL'
SELECT 1 FROM pg_roles WHERE rolname = :'role';
SQL
)" != "1" ]]; then
    psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -v role="$role" -v password="$password" <<'SQL'
CREATE ROLE :"role" LOGIN PASSWORD :'password';
SQL
  fi
}

create_database() {
  local database="$1"
  local owner="$2"

  if [[ "$(psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --tuples-only --no-align -v database="$database" <<'SQL'
SELECT 1 FROM pg_database WHERE datname = :'database';
SQL
)" != "1" ]]; then
    psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" -v database="$database" -v owner="$owner" <<'SQL'
CREATE DATABASE :"database" OWNER :"owner";
SQL
  fi
}

enable_postgis() {
  local database="$1"

  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$database" <<'SQL'
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS postgis_topology;
SQL
}

create_role "$GIS_USER" "$GIS_PASSWORD"
create_role "$GEONETWORK_DB_USER" "$GEONETWORK_DB_PASSWORD"

create_database "$GIS_DB" "$GIS_USER"
create_database "$GEONETWORK_DB" "$GEONETWORK_DB_USER"

enable_postgis "$GIS_DB"
