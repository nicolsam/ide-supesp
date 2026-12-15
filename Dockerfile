FROM --platform=$BUILDPLATFORM node:24.24.0-alpine@sha256:0b019592717d952c939500c73f855a8441f7b6d0b9ad4b4cdcaf086c7de477c4 AS build
WORKDIR /webgis
COPY package.json package-lock.json ./
RUN npm ci --include=dev --ignore-scripts --no-audit --no-fund
COPY vite.config.js tailwind.config.cjs ./
COPY app/ ./app/
RUN npm run build

FROM ghcr.io/nginx/nginx-unprivileged:1.30.9-alpine-slim@sha256:2f4941bde3c236817a85477f838e0a327cca4f221a20d01bcd49d5b34153636f

# Identifique o WebGIS sem atribuir a licença e a revisão da base ao aplicativo.
ARG APP_VERSION=local
ARG VCS_REF
ARG BUILD_DATE
LABEL org.opencontainers.image.title="IDE-SUPESP" \
      org.opencontainers.image.description="WebGIS da SUPESP" \
      org.opencontainers.image.source="https://github.com/nicolsam/ide-supesp" \
      org.opencontainers.image.url="https://github.com/nicolsam/ide-supesp" \
      org.opencontainers.image.version="${APP_VERSION}" \
      org.opencontainers.image.revision="${VCS_REF}" \
      org.opencontainers.image.created="${BUILD_DATE}" \
      org.opencontainers.image.licenses="" \
      maintainer=""

COPY docker/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /webgis/dist/ /srv/ide-supesp/

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
    CMD wget -q -O /dev/null http://127.0.0.1:8080/healthz || exit 1
