#!/usr/bin/env bash
set -Eeuo pipefail

until pg_isready \
  --host="${GEONETWORK_DB_HOST:-127.0.0.1}" \
  --port="${GEONETWORK_DB_PORT:-5432}" \
  --username="$GEONETWORK_DB_USER" \
  --dbname="$GEONETWORK_DB" >/dev/null 2>&1; do
  sleep 2
done

elasticsearch_host="${ELASTICSEARCH_HOST:-127.0.0.1}"
elasticsearch_port="${ELASTICSEARCH_PORT:-9200}"

until curl --fail --silent --max-time 5 http://${elasticsearch_host}:${elasticsearch_port}/ >/dev/null; do
  sleep 2
done

if [[ ! "${WEBAPP_CONTEXT_PATH:-}" =~ ^/[a-zA-Z0-9_-]+$ ]]; then
  echo "ERROR: WEBAPP_CONTEXT_PATH must be a simple absolute path." >&2
  exit 1
fi

export CATALINA_HOME=/opt/geonetwork-tomcat
export JAVA_HOME=/opt/geonetwork-java
export PATH="$JAVA_HOME/bin:$CATALINA_HOME/bin:$PATH"

context_name="${WEBAPP_CONTEXT_PATH#/}"
context_file="$CATALINA_HOME/conf/Catalina/localhost/${context_name}.xml"
mkdir -p "$(dirname "$context_file")"
if [[ ! -f "$context_file" ]]; then
  cp /opt/geonetwork-share/geonetwork_context_template.xml "$context_file"
  sed -i "s#GEONETWORK_CONTEXT_PATH#${WEBAPP_CONTEXT_PATH}#" "$context_file"
fi

export JAVA_OPTS="${JAVA_OPTS:-} -Djava.security.egd=file:/dev/./urandom -Djava.awt.headless=true -Xms${GEONETWORK_INITIAL_MEMORY:-512M} -Xmx${GEONETWORK_MAXIMUM_MEMORY:-2G}"
export CATALINA_OPTS="${GN_CONFIG_PROPERTIES:--Dgeonetwork.dir=/catalogue-data -Dgeonetwork.formatter.dir=/catalogue-data/data/formatter -Dgeonetwork.schema.dir=/opt/geonetwork/WEB-INF/data/config/schema_plugins -Dgeonetwork.indexConfig.dir=/opt/geonetwork/WEB-INF/data/config/index -Des.host=${elasticsearch_host} -Des.protocol=http -Des.port=${elasticsearch_port} -Des.url=http://${elasticsearch_host}:${elasticsearch_port}}"

exec "$CATALINA_HOME/bin/catalina.sh" run

