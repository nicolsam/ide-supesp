# GeoServer, GeoNetwork, and PostGIS Stack

## Single AMD64 Image for Portainer

The root `Dockerfile` builds one `linux/amd64` image containing PostgreSQL/PostGIS,
GeoServer, GeoNetwork, and Elasticsearch. The processes are supervised inside the
container, while their data remains in four independent Docker volumes.

Build and publish it from an AMD64 machine (or with Buildx):

```bash
docker buildx build \
  --platform linux/amd64 \
  --tag REGISTRY/ide-supesp:VERSION \
  --push .
```

In Portainer, create a Stack from `docker-compose.portainer.yml`, set
`IDE_SUPESP_IMAGE` to that immutable image tag, and provide the four required
password variables. PostgreSQL is bound to localhost by default; publish
GeoServer and GeoNetwork through a TLS reverse proxy. On the Docker host, set
`vm.max_map_count=262144` for Elasticsearch.

After the first login, change the GeoNetwork application administrator password
(`admin` / `admin`) in its interface. The image configures the GeoNetwork database
password, but the upstream application does not expose an environment variable
for its initial web administrator password.

This stack is for serving GeoPackage data through WMS and WFS. The intended flow is:

1. Import `.gpkg` layers from QGIS into PostGIS.
2. Publish the PostGIS tables as WMS/WFS layers in GeoServer.
3. Register or harvest the GeoServer service metadata in GeoNetwork.

## Start

```bash
cp .env.example .env
docker compose up -d
```

If your user is not in the `docker` group, run Docker commands with `sudo`:

```bash
sudo docker compose up -d
```

The default `.env.example` uses the ARM64 override because this project is currently being run on an ARM machine. For an x86_64/amd64 server, change this line in `.env`:

```dotenv
COMPOSE_FILE=docker-compose.yml:docker-compose.amd64.yml
```

For ARM64, keep:

```dotenv
COMPOSE_FILE=docker-compose.yml:docker-compose.arm64.yml
```

The ARM64 override runs GeoNetwork and Elasticsearch natively, but forces PostGIS and GeoServer to `linux/amd64` because the checked default images are not published as ARM64 images. That requires Docker's QEMU/binfmt emulation support on the ARM host. Docker Desktop usually includes this; on Linux servers you may need to install it separately.

Default local URLs:

- GeoServer: <http://localhost:8080/geoserver>
- GeoNetwork: <http://localhost:8081/geonetwork>
- PostgreSQL/PostGIS for QGIS: `localhost:5432`

Default application credentials:

- GeoServer: `admin` / `geoserver`
- GeoNetwork: `admin` / `admin`

Change all passwords in `.env` before using this beyond a private local machine.

## How It Works

PostGIS stores the actual spatial data. QGIS connects to the local PostgreSQL port and imports layers from your GPKG file into the `gis` database. GeoServer connects to that same database over Docker's internal network using the hostname `postgis`, then exposes selected tables as OGC services. GeoNetwork is the catalogue: it stores metadata records and links to the GeoServer WMS/WFS endpoints so users can discover the datasets.

Elasticsearch is included because GeoNetwork 4.x requires it for indexing catalogue records.

## Architecture Modes

This repository uses Compose override files to make the CPU architecture explicit:

- `docker-compose.amd64.yml`: runs all services as `linux/amd64`.
- `docker-compose.arm64.yml`: runs GeoNetwork and Elasticsearch as `linux/arm64`, and runs PostGIS and GeoServer as `linux/amd64` through emulation.
- `docker-compose.arm64-native.yml`: forces all services to `linux/arm64`. Use this only after replacing the default PostGIS and GeoServer image tags with ARM64-capable images.

Check the resolved configuration:

```bash
docker compose config
```

On an ARM Linux host, if amd64 emulated containers fail to start with an `exec format error`, install binfmt support:

```bash
docker run --privileged --rm tonistiigi/binfmt --install amd64
```

Then retry:

```bash
docker compose up -d
```

GeoServer can take several minutes to become healthy on ARM because the default GeoServer image runs through amd64 emulation. During first startup, `docker compose ps` may show `health: starting` while GeoServer initializes Tomcat, its data directory, WMS/WFS services, and GeoWebCache.

## Import GPKG Data From QGIS

Create a PostgreSQL connection in QGIS:

- Host: `localhost`
- Port: `5432`
- Database: `gis`
- Username: value of `GIS_USER` in `.env`
- Password: value of `GIS_PASSWORD` in `.env`

Then import layers from a GeoPackage:

1. Open **Database > DB Manager**.
2. Select the `gis` PostGIS connection.
3. Choose **Import Layer/File**.
4. Pick the `.gpkg` layer.
5. Set the target schema/table name.
6. Enable spatial index creation if QGIS offers it.

After import, the tables live in PostGIS and are ready for GeoServer.

## Publish Layers in GeoServer

In GeoServer, create a PostGIS store:

- Workspace: create one for your project, for example `sup_inde`.
- Data source type: **PostGIS**.
- Host: `postgis`
- Port: `5432`
- Database: `gis`
- Schema: `public` unless you imported elsewhere.
- User: value of `GIS_USER` in `.env`
- Password: value of `GIS_PASSWORD` in `.env`

Then publish the imported tables as layers. Set the declared SRS and bounding boxes when prompted.

Example service URLs after publishing:

- WMS capabilities: `http://localhost:8080/geoserver/sup_inde/wms?service=WMS&request=GetCapabilities`
- WFS capabilities: `http://localhost:8080/geoserver/sup_inde/wfs?service=WFS&request=GetCapabilities`

Replace `sup_inde` with your workspace name.

## Catalogue Services in GeoNetwork

Use GeoNetwork to create metadata records for the datasets or to harvest GeoServer service metadata. For manual records, add online resources that point to the GeoServer WMS/WFS capabilities URLs. For harvesting, use the GeoServer WMS/WFS endpoint as the source service and let GeoNetwork index the discovered layers.

GeoNetwork stores catalogue records in the `geonetwork` PostgreSQL database and indexes them in Elasticsearch.

## Production Baseline Notes

- Do not publish PostgreSQL directly to the internet. This compose file binds it to `127.0.0.1` for local QGIS access.
- Put GeoServer and GeoNetwork behind a reverse proxy with TLS for server deployments.
- Set stable public service URLs in GeoServer global settings so capabilities documents advertise the external HTTPS URL, not the internal Docker hostname.
- Change the GeoServer and GeoNetwork admin passwords immediately.
- Use strong `.env` database passwords before first startup. The database initialization script runs only when the `postgis_data` volume is empty.
- Back up the Docker volumes: `postgis_data`, `geoserver_data`, `geonetwork_data`, and `elasticsearch_data`.

## Stop and Reset

Stop containers without deleting data:

```bash
docker compose down
```

Delete all persisted data and re-run database initialization:

```bash
docker compose down -v
docker compose up -d
```
