# syntax=docker/dockerfile:1.7

# This image is intentionally AMD64-only because it is delivered as a single
# Portainer artifact for the target server. Each upstream application remains
# an independent process inside the container.
ARG GEONETWORK_IMAGE=geonetwork:4.4.11
ARG ELASTICSEARCH_IMAGE=elasticsearch:8.19.13
ARG GEOSERVER_IMAGE=docker.osgeo.org/geoserver:2.28.x

FROM --platform=linux/amd64 ${GEONETWORK_IMAGE} AS geonetwork_source
FROM --platform=linux/amd64 ${ELASTICSEARCH_IMAGE} AS elasticsearch_source
FROM --platform=linux/amd64 ${GEOSERVER_IMAGE} AS runtime

USER root

ARG DEBIAN_FRONTEND=noninteractive

# Ubuntu 24.04 currently supplies PostgreSQL 16 and PostGIS 3.4. PostgreSQL is
# installed in the final image; the other applications are copied from their
# official images so their complete runtimes remain intact.
RUN sed -i 's%http://security.ubuntu.com/ubuntu%http://archive.ubuntu.com/ubuntu%g; s%noble-security%noble-updates%g' /etc/apt/sources.list /etc/apt/sources.list.d/*.sources 2>/dev/null || true
RUN apt-get update \
    && apt-get install --yes --no-install-recommends \
        ca-certificates \
        curl \
        postgis \
        postgresql-postgis \
        postgresql \
        postgresql-contrib \
        procps \
        supervisor \
    && rm -rf /var/lib/apt/lists/* \
    && rm -rf /var/lib/postgresql/*/main

# GeoNetwork keeps its own Tomcat and Java runtime so it does not conflict with
# GeoServer's Java/Tomcat versions.
COPY --from=geonetwork_source /opt/geonetwork /opt/geonetwork
COPY --from=geonetwork_source /opt/java/openjdk /opt/geonetwork-java
COPY --from=geonetwork_source /usr/local/tomcat /opt/geonetwork-tomcat
COPY --from=geonetwork_source /usr/local/share/geonetwork /opt/geonetwork-share

# Elasticsearch includes its own supported JDK.
COPY --from=elasticsearch_source --chown=root:root /usr/share/elasticsearch /usr/share/elasticsearch

COPY docker/postgis/init/10-create-databases.sh /opt/ide-supesp/init/10-create-databases.sh
COPY docker/all-in-one/entrypoint.sh /usr/local/bin/ide-supesp-entrypoint
COPY docker/all-in-one/start-postgres.sh /usr/local/bin/start-postgres
COPY docker/all-in-one/start-geonetwork.sh /usr/local/bin/start-geonetwork
COPY docker/all-in-one/healthcheck.sh /usr/local/bin/ide-supesp-healthcheck
COPY docker/all-in-one/supervisord.conf /etc/supervisor/conf.d/ide-supesp.conf

RUN chmod 0755 \
        /opt/ide-supesp/init/10-create-databases.sh \
        /usr/local/bin/ide-supesp-entrypoint \
        /usr/local/bin/start-postgres \
        /usr/local/bin/start-geonetwork \
        /usr/local/bin/ide-supesp-healthcheck \
    && groupadd --system elasticsearch-runtime \
    && useradd --system --gid elasticsearch-runtime --home-dir /usr/share/elasticsearch elasticsearch-runtime \
    && chown -R elasticsearch-runtime:elasticsearch-runtime \
        /usr/share/elasticsearch/config \
        /usr/share/elasticsearch/data \
        /usr/share/elasticsearch/logs \
        /usr/share/elasticsearch/plugins \
    && sed -i \
        -e 's/<Server port="8005"/<Server port="8006"/' \
        -e 's/Connector port="8080"/Connector port="8081"/' \
        /opt/geonetwork-tomcat/conf/server.xml \
    && mkdir -p \
        /catalogue-data \
        /opt/geoserver_data \
        /run/postgresql \
        /var/log/supervisor \
    && chown postgres:postgres /run/postgresql

ENV PGDATA=/var/lib/postgresql/data \
    POSTGRES_ADMIN_USER=postgres \
    POSTGRES_DEFAULT_DB=postgres \
    GIS_DB=gis \
    GIS_USER=gis \
    GEONETWORK_DB=geonetwork \
    GEONETWORK_DB_USER=geonetwork \
    GEONETWORK_DB_HOST=127.0.0.1 \
    GEONETWORK_DB_PORT=5432 \
    GEONETWORK_DB_TYPE=postgres \
    WEBAPP_CONTEXT_PATH=/geonetwork \
    GEOSERVER_DATA_DIR=/opt/geoserver_data \
    GEOSERVER_INITIAL_MEMORY=512M \
    GEOSERVER_MAXIMUM_MEMORY=2G \
    GEONETWORK_INITIAL_MEMORY=512M \
    GEONETWORK_MAXIMUM_MEMORY=2G \
    ELASTICSEARCH_JAVA_OPTS="-Xms1G -Xmx1G"

EXPOSE 5432 8080 8081

VOLUME ["/var/lib/postgresql/data", "/opt/geoserver_data", "/catalogue-data", "/usr/share/elasticsearch/data"]

HEALTHCHECK --interval=30s --timeout=15s --start-period=10m --retries=10 \
    CMD ["/usr/local/bin/ide-supesp-healthcheck"]

ENTRYPOINT ["/usr/local/bin/ide-supesp-entrypoint"]

