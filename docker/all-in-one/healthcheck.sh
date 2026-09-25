#!/usr/bin/env bash
set -Eeuo pipefail

pg_isready \
  --host=127.0.0.1 \
  --port=5432 \
  --username="${POSTGRES_ADMIN_USER:-postgres}" \
  --dbname="${POSTGRES_DEFAULT_DB:-postgres}" >/dev/null

curl --fail --silent --max-time 10 http://127.0.0.1:9200/ >/dev/null
curl --fail --silent --max-time 20 http://127.0.0.1:8080/geoserver/web/ >/dev/null
curl --fail --silent --max-time 20 http://127.0.0.1:8081/geonetwork/srv/eng/catalog.search >/dev/null

