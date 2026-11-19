/** LayerManager: ogc. */
class LayerManagerOgc {
    normalizarUrlOGC(url) {
        if (!url) return '';
        let clean = url.trim();
        if (clean.includes('?')) {
            clean = clean.split('?')[0];
        }
        return clean.replace(/\/+$/, '');
    }

    // Adiciona um GeoServiço WMS com normalização de URL

    adicionarCamadaExternaWMS(nome, url, layerName) {
        try {
            const id = 'wms_' + Date.now();
            const cleanUrl = this.normalizarUrlOGC(url);
            const config = {
                id: id,
                nome: nome || layerName,
                cor: '#10b981',
                isExterna: true,
                isWMS: true,
                url: cleanUrl,
                layerName: layerName
            };

            const layer = L.tileLayer.wms(cleanUrl, {
                pane: 'paneRasterImagery',
                layers: layerName,
                format: 'image/png',
                transparent: true,
                version: '1.1.1',
                attribution: "GeoServiço OGC WMS"
            });

            layer.ideConfig = config;
            this.camadasInstancias[id] = layer;
            this.map.addLayer(layer);
            this.salvarEstadoCamadas();
            return config;
        } catch(e) {
            console.error("Erro ao adicionar WMS:", e);
            throw e;
        }
    }

    // Adiciona um GeoServiço WFS OGC (Vetor) com tratamento inteligente de CORS e fallback WMS

    async adicionarCamadaExternaWFS(nome, url, typeName) {
        const cleanUrl = this.normalizarUrlOGC(url);
        const requestUrl = `${cleanUrl}?service=WFS&version=1.1.0&request=GetFeature&typeName=${encodeURIComponent(typeName)}&outputFormat=application/json&srsname=EPSG:4326`;

        let dados = null;

        try {
            const res = await fetch(requestUrl);
            if (!res.ok) {
                const altUrl = `${cleanUrl}?service=WFS&version=1.0.0&request=GetFeature&typeName=${encodeURIComponent(typeName)}&outputFormat=json`;
                const altRes = await fetch(altUrl);
                if (!altRes.ok) throw new Error(`HTTP ${res.status}`);
                dados = await altRes.json();
            } else {
                dados = await res.json();
            }
        } catch(fetchErr) {
            console.warn("[OGC Engine] Falha na consulta direta WFS (CORS ou formato restrito). Ativando modo WMS:", fetchErr);
            // Fallback WMS: imagens de tiles WMS não são bloqueadas por CORS pelos navegadores
            const wmsConfig = this.adicionarCamadaExternaWMS(`${nome} (Modo WMS)`, cleanUrl, typeName);
            wmsConfig.modoFallback = true;
            wmsConfig.aviso = "Carregado como WMS Tiles devido a restrição de CORS no servidor remoto.";
            return wmsConfig;
        }

        const id = 'wfs_' + Date.now();
        const config = { id: id, nome: nome || typeName, cor: '#06b6d4', isExterna: true, isWFS: true, url: cleanUrl, typeName: typeName, weight: 2.5, fillOpacity: 0.25 };

        const layer = L.geoJSON(dados, {
            pane: 'paneTerritorialPolygons',
            style: { color: config.cor, weight: config.weight, fillColor: config.cor, fillOpacity: config.fillOpacity },
            pointToLayer: (f, ll) => L.circleMarker(ll, { pane: 'paneOperationalPoints', radius: 7, fillColor: config.cor, color: '#ffffff', weight: 2, fillOpacity: 1 }),
            onEachFeature: (f, l) => this.configurarInteracao(l, f, config, f.geometry && (f.geometry.type === 'Point' || f.geometry.type === 'MultiPoint'))
        });

        layer.ideConfig = config;
        this.camadasInstancias[id] = layer;
        this.map.addLayer(layer);

        if (layer.getBounds && layer.getBounds().isValid()) {
            this.map.fitBounds(layer.getBounds(), { padding: [25, 25] });
        }

        this.salvarEstadoCamadas();
        return config;
    }

    // Consulta e descobre camadas via GetCapabilities (WFS ou WMS)

    async consultarGetCapabilities(url, serviceType = 'WMS') {
        const cleanUrl = this.normalizarUrlOGC(url);
        const tipo = serviceType.toUpperCase();
        const capUrl = `${cleanUrl}?service=${tipo}&request=GetCapabilities`;

        try {
            const res = await fetch(capUrl);
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const text = await res.text();
            const parser = new DOMParser();
            const xml = parser.parseFromString(text, 'text/xml');

            const camadas = [];
            if (tipo === 'WFS') {
                const featureTypes = xml.querySelectorAll('FeatureType, wfs\\:FeatureType');
                featureTypes.forEach(ft => {
                    const name = ft.querySelector('Name, wfs\\:Name')?.textContent?.trim();
                    const title = ft.querySelector('Title, wfs\\:Title')?.textContent?.trim() || name;
                    if (name) camadas.push({ name, title });
                });
            } else {
                const layers = xml.querySelectorAll('Layer');
                layers.forEach(ly => {
                    const name = ly.querySelector('Name')?.textContent?.trim();
                    const title = ly.querySelector('Title')?.textContent?.trim() || name;
                    if (name && !camadas.some(c => c.name === name)) {
                        camadas.push({ name, title });
                    }
                });
            }
            return { sucesso: true, camadas, total: camadas.length, url: cleanUrl };
        } catch (err) {
            console.error(`Erro ao consultar GetCapabilities ${tipo}:`, err);
            return {
                sucesso: false,
                mensagem: `Não foi possível listar camadas automaticamente (${err.message}). Você pode digitar o nome da camada diretamente.`,
                url: cleanUrl
            };
        }
    }

    removerCamadaExterna(id) {
        if(this.camadasInstancias[id]) {
            this.map.removeLayer(this.camadasInstancias[id]);
            delete this.camadasInstancias[id];
            this.salvarEstadoCamadas();
        }
    }
}

composeFeatures(LayerManager, LayerManagerOgc);
