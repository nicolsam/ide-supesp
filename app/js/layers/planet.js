import { IDEConfig } from '../config/app-config.js';

/** LayerManager: planet. */
export class LayerManagerPlanet {
    getPlanetTileUrl(mosaicoId) {
        const mosaic = mosaicoId || this.mosaicoPlanetAtivo;
        const cfg = (typeof IDEConfig !== 'undefined' && IDEConfig.raster) ? IDEConfig.raster : (typeof window !== 'undefined' && window.IDEConfig ? window.IDEConfig.raster : null);
        const apiKey = cfg ? cfg.getApiKey() : '';
        const template = cfg ? cfg.templateUrl : 'https://tiles.planet.com/basemaps/v1/planet-tiles/{mosaic}/gmap/{z}/{x}/{y}.png?api_key={apiKey}';
        return template.replace('{mosaic}', mosaic).replace('{apiKey}', apiKey);
    }

    /**
     * Instancia uma camada Leaflet TileLayer para o mosaico Planet desejado.
     * @param {string} mosaicoId - ID do mosaico
     * @param {number} opacidade - Opacidade da camada (0.0 a 1.0)
     * @returns {L.TileLayer}
     */

    criarCamadaTilePlanet(mosaicoId, opacidade = 1.0, opcoesExtras = {}) {
        const url = this.getPlanetTileUrl(mosaicoId);
        const cfg = (typeof IDEConfig !== 'undefined' && IDEConfig.raster) ? IDEConfig.raster : (typeof window !== 'undefined' && window.IDEConfig ? window.IDEConfig.raster : null);
        const maxNativeZoom = cfg ? (cfg.maxNativeZoom || 15) : 15;
        const layer = L.tileLayer(url, {
            pane: 'paneRasterImagery',
            attribution: cfg ? cfg.atribuicao : 'Imagens © Planet Labs | Programa Brasil M.A.I.S.',
            maxZoom: cfg ? cfg.maxZoom : 20,
            maxNativeZoom: maxNativeZoom,
            bounds: L.latLngBounds([[-35.0, -75.0], [6.0, -28.0]]),
            noWrap: true,
            crossOrigin: true,
            opacity: opacidade,
            zIndex: 300,
            ...opcoesExtras
        });
        layer._mosaicoId = mosaicoId;

        // Sanitização estrita: garante que o zoom (z), x e y sejam sempre inteiros limpos,
        // evitando que valores fracionários do zoom contínuo (ex: 8.143...) causem HTTP 400 no servidor Planet.
        layer.getTileUrl = function(coords) {
            const zRaw = (this._getZoomForUrl ? this._getZoomForUrl() : coords.z);
            const zInt = Math.max(0, Math.min(maxNativeZoom, Math.round(Number(zRaw))));
            const sanitizedCoords = {
                x: Math.round(Number(coords.x)),
                y: Math.round(Number(coords.y)),
                z: zInt
            };
            const data = {
                r: (typeof L.Browser !== 'undefined' && L.Browser.retina) ? '@2x' : '',
                s: this._getSubdomain ? this._getSubdomain(sanitizedCoords) : '',
                x: sanitizedCoords.x,
                y: sanitizedCoords.y,
                z: sanitizedCoords.z
            };
            return L.Util.template(this._url, L.Util.extend(data, this.options));
        };

        layer.on('tileerror', (error) => {
            const url = error.tile ? error.tile.src : '';
            console.warn(`[Planet Tile Error] Falha ao carregar tile (${mosaicoId}):`, error.coords, url);
        });
        return layer;
    }

    /**
     * Ativa ou desativa a camada raster do mosaico Planet no mapa.
     * @param {boolean} ativo
     */

    ativarCamadaPlanet(ativo) {
        this.isPlanetAtivo = !!ativo;
        if (this.isPlanetAtivo) {
            if (!this.planetLayer) {
                this.planetLayer = this.criarCamadaTilePlanet(this.mosaicoPlanetAtivo, this.opacidadePlanet);
            }
            if (!this.map.hasLayer(this.planetLayer)) {
                this.map.addLayer(this.planetLayer);
            }
        } else {
            if (this.planetLayer && this.map.hasLayer(this.planetLayer)) {
                this.map.removeLayer(this.planetLayer);
            }
        }
    }

    /**
     * Alterna o mosaico mensal Planet exibido na camada raster principal.
     * @param {string} mosaicoId
     */

    setMosaicoPlanet(mosaicoId) {
        this.mosaicoPlanetAtivo = mosaicoId;
        if (this.planetLayer) {
            const estavaNoMapa = this.map.hasLayer(this.planetLayer);
            if (estavaNoMapa) {
                this.map.removeLayer(this.planetLayer);
            }
            this.planetLayer = this.criarCamadaTilePlanet(this.mosaicoPlanetAtivo, this.opacidadePlanet);
            if (estavaNoMapa || this.isPlanetAtivo) {
                this.map.addLayer(this.planetLayer);
            }
        }
    }

    /**
     * Ajusta a opacidade da camada raster Planet.
     * @param {number} opacidade - Valor entre 0 e 1
     */

    setOpacidadePlanet(opacidade) {
        this.opacidadePlanet = parseFloat(opacidade);
        if (this.planetLayer && this.planetLayer.setOpacity) {
            this.planetLayer.setOpacity(this.opacidadePlanet);
        }
    }

    /**
     * Atualiza todas as camadas raster quando uma nova API Key é cadastrada.
     */

    recarregarPlanetKey() {
        if (this.planetLayer) {
            const estavaNoMapa = this.map.hasLayer(this.planetLayer);
            if (estavaNoMapa) this.map.removeLayer(this.planetLayer);
            this.planetLayer = this.criarCamadaTilePlanet(this.mosaicoPlanetAtivo, this.opacidadePlanet);
            if (estavaNoMapa) this.map.addLayer(this.planetLayer);
        }
    }

    /* =========================================================================
       FASE 3: IMPORTAÇÃO E VISUALIZAÇÃO DE CAMADAS RASTER GEORREFERENCIADAS
       (GeoTIFF, World Files, JP2, IMG, ECW)
       ========================================================================= */

    /**
     * Registra os Sistemas de Referência de Coordenadas (CRS) brasileiros mais utilizados no Proj4.
     */
}
