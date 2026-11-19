/** LayerManager: raster. */
class LayerManagerRaster {
    initProj4Defs() {
        if (typeof proj4 !== 'undefined') {
            // SIRGAS 2000 / UTM zone 24S (Oficial no Ceará e Nordeste)
            proj4.defs('EPSG:31984', '+proj=utm +zone=24 +south +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs');
            // SIRGAS 2000 / UTM zone 23S
            proj4.defs('EPSG:31983', '+proj=utm +zone=23 +south +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs');
            // SIRGAS 2000 Geográfico
            proj4.defs('EPSG:4674', '+proj=longlat +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +no_defs');
            // SAD69 / UTM zone 24S (Histórico)
            proj4.defs('EPSG:29184', '+proj=utm +zone=24 +south +ellps=aust_SA +towgs84=-66.87,4.37,-38.52,0,0,0,0 +units=m +no_defs');
            // WGS 84 e Web Mercator
            proj4.defs('EPSG:4326', '+proj=longlat +datum=WGS84 +no_defs');
            proj4.defs('EPSG:3857', '+proj=merc +a=6378137 +b=6378137 +lat_ts=0 +lon_0=0 +x_0=0 +y_0=0 +k=1 +units=m +nadgrids=@null +wktext +no_defs');
        }
    }

    /**
     * Importa e renderiza um arquivo GeoTIFF (.tif, .tiff) no Leaflet utilizando GeoRaster.
     * @param {string} nome - Nome do arquivo ou identificador da camada
     * @param {ArrayBuffer} arrayBuffer - Conteúdo binário do arquivo GeoTIFF
     * @returns {Promise<object>} Informações da camada criada
     */

    async adicionarGeoTIFF(nome, arrayBuffer) {
        if (typeof parseGeoraster === 'undefined' || typeof GeoRasterLayer === 'undefined') {
            throw new Error("As bibliotecas GeoRaster/GeoTIFF não foram encontradas. Verifique a conexão com o servidor local.");
        }

        const georaster = await parseGeoraster(arrayBuffer);
        const id = 'raster_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);

        // Instancia a camada Leaflet com resolução balanceada e zIndex 3 (acima do basemap e satélite, sob os vetores)
        const layer = new GeoRasterLayer({
            georaster: georaster,
            opacity: 1.0,
            resolution: 256,
            pane: 'paneRasterImagery',
            zIndex: 300
        });

        this.map.addLayer(layer);

        // Calcula o Bounding Box em WGS84 para enquadramento cartográfico
        let bounds = null;
        try {
            if (georaster.projection === 4326 || georaster.projection === 'EPSG:4326') {
                bounds = L.latLngBounds([georaster.ymin, georaster.xmin], [georaster.ymax, georaster.xmax]);
            } else if (typeof proj4 !== 'undefined') {
                const srcProj = georaster.projection ? (String(georaster.projection).includes(':') ? String(georaster.projection) : 'EPSG:' + georaster.projection) : 'EPSG:31984';
                const sw = proj4(srcProj, 'EPSG:4326', [georaster.xmin, georaster.ymin]);
                const ne = proj4(srcProj, 'EPSG:4326', [georaster.xmax, georaster.ymax]);
                bounds = L.latLngBounds([sw[1], sw[0]], [ne[1], ne[0]]);
            } else {
                bounds = layer.getBounds ? layer.getBounds() : L.latLngBounds([georaster.ymin, georaster.xmin], [georaster.ymax, georaster.xmax]);
            }
        } catch (err) {
            console.warn("Aviso ao reprojetar coordenadas do GeoTIFF:", err);
            bounds = layer.getBounds ? layer.getBounds() : null;
        }

        if (bounds && bounds.isValid && bounds.isValid()) {
            this.map.fitBounds(bounds, { padding: [30, 30] });
        }

        const info = `${georaster.width} × ${georaster.height} px • ${georaster.numberOfRasters} banda(s)`;

        this.camadasRasterExternas[id] = {
            id: id,
            nome: nome || 'GeoTIFF_' + id,
            tipo: 'geotiff',
            layer: layer,
            georaster: georaster,
            bounds: bounds,
            visivel: true,
            opacidade: 1.0,
            info: info
        };

        return this.camadasRasterExternas[id];
    }

    /**
     * Importa e georreferencia imagens matriciais com World File (.tfw, .j2w, .wld) ou limites manuais.
     * @param {string} nome
     * @param {string} dataUrl - URL base64 da imagem
     * @param {string|null} worldFileText - Texto com os 6 parâmetros do World File (A, D, B, E, C, F)
     * @param {string} crsCode - Código do CRS (ex: 'EPSG:31984')
     * @param {number[]|null} boundsManual - [latMin, lngMin, latMax, lngMax]
     * @returns {Promise<object>}
     */

    async adicionarImagemRaster(nome, dataUrl, worldFileText = null, crsCode = 'EPSG:31984', boundsManual = null) {
        const id = 'raster_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
        let bounds = null;

        if (boundsManual && boundsManual.length === 4) {
            bounds = L.latLngBounds([boundsManual[0], boundsManual[1]], [boundsManual[2], boundsManual[3]]);
        } else if (worldFileText) {
            const lines = worldFileText.trim().split(/\r?\n/).map(l => parseFloat(l.trim())).filter(n => !isNaN(n));
            if (lines.length < 6) {
                throw new Error("World File inválido. Deve conter 6 parâmetros numéricos (A, D, B, E, C, F).");
            }
            const [A, D, B, E, C, F] = lines;

            // Determina as dimensões da imagem para cálculo da extensão espacial
            const img = new Image();
            await new Promise((resolve, reject) => {
                img.onload = resolve;
                img.onerror = () => reject(new Error("Falha ao ler os pixels da imagem para georreferenciamento."));
                img.src = dataUrl;
            });

            const width = img.naturalWidth || img.width;
            const height = img.naturalHeight || img.height;

            const xMin = C;
            const yMax = F;
            const xMax = C + (width * A);
            const yMin = F + (height * E);

            if (crsCode === 'EPSG:4326' || crsCode === 'WGS84') {
                bounds = L.latLngBounds([Math.min(yMin, yMax), Math.min(xMin, xMax)], [Math.max(yMin, yMax), Math.max(xMin, xMax)]);
            } else if (typeof proj4 !== 'undefined') {
                const sw = proj4(crsCode, 'EPSG:4326', [Math.min(xMin, xMax), Math.min(yMin, yMax)]);
                const ne = proj4(crsCode, 'EPSG:4326', [Math.max(xMin, xMax), Math.max(yMin, yMax)]);
                bounds = L.latLngBounds([sw[1], sw[0]], [ne[1], ne[0]]);
            } else {
                bounds = L.latLngBounds([Math.min(yMin, yMax), Math.min(xMin, xMax)], [Math.max(yMin, yMax), Math.max(xMin, xMax)]);
            }
        } else {
            throw new Error("Informe o arquivo World File (.tfw, .j2w, .wld) ou os limites de coordenadas.");
        }

        if (!bounds || !bounds.isValid()) {
            throw new Error("Não foi possível calcular o retângulo envolvente da imagem.");
        }

        const layer = L.imageOverlay(dataUrl, bounds, {
            pane: 'paneRasterImagery',
            opacity: 1.0,
            zIndex: 300
        });

        this.map.addLayer(layer);
        this.map.fitBounds(bounds, { padding: [30, 30] });

        this.camadasRasterExternas[id] = {
            id: id,
            nome: nome || 'Imagem_' + id,
            tipo: 'worldfile',
            layer: layer,
            bounds: bounds,
            visivel: true,
            opacidade: 1.0,
            info: `Georreferenciada (${crsCode})`
        };

        return this.camadasRasterExternas[id];
    }

    /**
     * Remove uma camada raster externa do mapa e do catálogo.
     * @param {string} id
     */

    removerCamadaRasterExterna(id) {
        const item = this.camadasRasterExternas[id];
        if (!item) return;

        if (item.layer && this.map.hasLayer(item.layer)) {
            this.map.removeLayer(item.layer);
        }
        delete this.camadasRasterExternas[id];
    }

    /**
     * Alterna a visibilidade (on/off) de uma camada raster externa no mapa.
     * @param {string} id
     * @param {boolean} visivel
     */

    toggleVisibilidadeRasterExterna(id, visivel) {
        const item = this.camadasRasterExternas[id];
        if (!item || !item.layer) return;

        item.visivel = !!visivel;
        if (item.visivel) {
            if (!this.map.hasLayer(item.layer)) {
                this.map.addLayer(item.layer);
            }
        } else {
            if (this.map.hasLayer(item.layer)) {
                this.map.removeLayer(item.layer);
            }
        }
    }

    /**
     * Ajusta a transparência da camada raster externa especificada.
     * @param {string} id
     * @param {number|string} opacidade (0.0 a 1.0)
     */

    setOpacidadeRasterExterna(id, opacidade) {
        const item = this.camadasRasterExternas[id];
        if (!item || !item.layer) return;

        const val = parseFloat(opacidade);
        item.opacidade = val;
        if (item.layer.setOpacity) {
            item.layer.setOpacity(val);
        }
    }

    /**
     * Executa zoom suave e enquadramento nos limites da camada raster externa.
     * @param {string} id
     */

    zoomParaRasterExterna(id) {
        const item = this.camadasRasterExternas[id];
        if (!item || !item.bounds) return;

        this.map.fitBounds(item.bounds, { padding: [35, 35] });
    }

    /**
     * Retorna a listagem atual de todas as camadas raster externas ativas.
     * @returns {object[]}
     */

    getListaRasterExternas() {
        return Object.values(this.camadasRasterExternas);
    }

    /**
     * Adiciona um Geo Serviço Raster (WMTS, XYZ Tiles ou WMS) com suporte a API Key e Autenticação HTTP.
     * @param {object} params
     * @returns {object}
     */

    adicionarGeoServicoRaster(params) {
        const id = params.id || 'geoservico_' + Date.now();
        const nome = params.nome || 'Geo Serviço ' + (params.tipo ? params.tipo.toUpperCase() : 'Raster');
        const tipo = String(params.tipo || 'xyz').toLowerCase();
        let url = (params.url || '').trim();
        const apiKey = (params.apiKey || '').trim();
        const modoAuth = params.modoAuth || 'query'; // 'query', 'bearer', 'basic'
        const usuario = (params.usuario || '').trim();
        const senha = (params.senha || '').trim();
        const wmsLayer = (params.wmsLayer || '').trim();

        if (!url) {
            throw new Error("URL do Geo Serviço não informada.");
        }

        // Se for modo query string e tiver apiKey, anexa à URL caso não esteja presente
        if (apiKey && modoAuth === 'query') {
            const paramName = params.paramName || 'api_key';
            if (!url.includes(`${paramName}=`)) {
                const sep = url.includes('?') ? '&' : '?';
                url = `${url}${sep}${paramName}=${encodeURIComponent(apiKey)}`;
            }
        }

        // Configuração de cabeçalhos de autenticação HTTP
        const headers = {};
        if (usuario && senha) {
            headers['Authorization'] = 'Basic ' + btoa(usuario + ':' + senha);
        } else if (apiKey && modoAuth === 'bearer') {
            headers['Authorization'] = 'Bearer ' + apiKey;
        } else if (apiKey && modoAuth === 'basic') {
            headers['Authorization'] = 'Basic ' + btoa(apiKey + ':');
        }

        let layer;
        if (tipo === 'wms') {
            if (!wmsLayer) {
                throw new Error("Para serviços WMS, informe o nome da camada (TypeName/Layers).");
            }
            const wmsOptions = {
                pane: 'paneRasterImagery',
                layers: wmsLayer,
                format: params.wmsFormat || 'image/png',
                transparent: true,
                attribution: params.atribuicao || 'Geo Serviço WMS',
                headers: headers,
                crossOrigin: true,
                opacity: typeof params.opacidade === 'number' ? params.opacidade : 1.0,
                onAuthRequired: (tileUrl) => {
                    if (window.app && window.app.uiController && window.app.uiController.abrirJanelaAutenticacao) {
                        window.app.uiController.abrirJanelaAutenticacao(id);
                    }
                }
            };
            layer = L.tileLayer.wms.auth(url, wmsOptions);
        } else {
            // WMTS ou XYZ Tiles
            const tileOptions = {
                pane: 'paneRasterImagery',
                maxZoom: params.maxZoom || 22,
                attribution: params.atribuicao || 'Geo Serviço Raster',
                headers: headers,
                crossOrigin: true,
                opacity: typeof params.opacidade === 'number' ? params.opacidade : 1.0,
                onAuthRequired: (tileUrl) => {
                    if (window.app && window.app.uiController && window.app.uiController.abrirJanelaAutenticacao) {
                        window.app.uiController.abrirJanelaAutenticacao(id);
                    }
                }
            };
            layer = L.tileLayer.auth(url, tileOptions);
        }

        this.map.addLayer(layer);

        this.camadasRasterExternas[id] = {
            id: id,
            nome: nome,
            tipo: tipo === 'wms' ? 'geoservico_wms' : 'geoservico_wmts',
            layer: layer,
            bounds: null,
            visivel: true,
            opacidade: layer.options.opacity,
            info: tipo === 'wms' ? `WMS (${wmsLayer})` : 'WMTS / XYZ Tile',
            url: url,
            isGeoServico: true,
            params: params
        };

        return this.camadasRasterExternas[id];
    }

    /**
     * Testa preliminarmente a conexão a um Geo Serviço (GET de amostra).
     * @param {string} url
     * @param {object} headers
     * @returns {Promise<{ ok: boolean, status: number, statusText: string, needsAuth: boolean, error?: string }>}
     */

    async testarConexaoGeoServico(url, headers = {}) {
        try {
            // Se a URL contiver placeholders {z}/{x}/{y}, substitui para teste em nível de zoom 7 no Ceará
            let testUrl = url
                .replace('{z}', '7')
                .replace('{x}', '54')
                .replace('{y}', '74')
                .replace('{-y}', '74');

            // Se for WMS, adiciona GetCapabilities de teste
            if (!testUrl.includes('{') && (testUrl.toLowerCase().includes('wms') || testUrl.toLowerCase().includes('service='))) {
                const sep = testUrl.includes('?') ? '&' : '?';
                testUrl = `${testUrl}${sep}SERVICE=WMS&REQUEST=GetCapabilities`;
            }

            const res = await fetch(testUrl, {
                method: 'GET',
                headers: headers,
                mode: 'cors'
            });

            return {
                ok: res.ok,
                status: res.status,
                statusText: res.statusText,
                needsAuth: (res.status === 401 || res.status === 403)
            };
        } catch (e) {
            return {
                ok: false,
                status: 0,
                statusText: e.message || 'Erro de conexão/CORS',
                needsAuth: false,
                error: e.message
            };
        }
    }
}

composeFeatures(LayerManager, LayerManagerRaster);
