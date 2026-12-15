import { IDEConfig } from '../config/app-config.js';

/**
 * Núcleo do Mapa - Gerencia a instância do Leaflet, Mapas Base, Escala Gráfica
 * e Ferramentas Cartográficas (Geocodificador de Endereços e Coordenadas).
 */

export class MapCore {
    constructor(mapContainerId) {
        let centro = IDEConfig.mapa.centroInicial;
        let zoom = IDEConfig.mapa.zoomInicial;

        try {
            const savedView = localStorage.getItem('ide_map_view');
            if (savedView) {
                const parsed = JSON.parse(savedView);
                if (parsed && typeof parsed.lat === 'number' && typeof parsed.lng === 'number' && typeof parsed.zoom === 'number') {
                    centro = [parsed.lat, parsed.lng];
                    zoom = parsed.zoom;
                }
            }
        } catch (e) {
            console.warn('Erro ao carregar visualização salva do mapa:', e);
        }

        this.map = L.map(mapContainerId, {
            zoomControl: false, // Desabilita o controle padrão para reposicioná-lo
            zoomSnap: 0,        // Zoom contínuo sem snapping: garante enquadramento 100% exato no fitBounds
            zoomDelta: 0.5
        }).setView(centro, zoom);

        // 1. Reposicionar controle de zoom para o canto superior direito
        L.control.zoom({
            position: 'topright'
        }).addTo(this.map);

        // 2. Elemento Cartográfico: Escala Gráfica Dinâmica (Métrica em km/m)
        this.scaleControl = L.control.scale({
            position: 'bottomleft',
            metric: true,
            imperial: false,
            maxWidth: 150
        }).addTo(this.map);

        this.baseLayers = {};
        this.currentBaseLayer = null;
        this.marcadorBusca = null;

        // 3. Hierarquia Estrita de Panes (Z-Index) para Interoperabilidade Total
        // Garante coexistência perfeita sem que Rasters cubram Vetores ou Pontos!
        this.initCustomPanes();
        this.initBaseMaps();
        this.initPersistence();
    }

    initCustomPanes() {
        // Pane 1: Imagens Raster (Planet, GeoTIFF Drone, JPG Drone, WMS) - zIndex 300
        const rasterPane = this.map.createPane('paneRasterImagery');
        rasterPane.style.zIndex = '300';

        // Pane 2: Polígonos Territoriais (RISP, AIS, CIOPS, BPM, etc. e vetores externos) - zIndex 400
        const polyPane = this.map.createPane('paneTerritorialPolygons');
        polyPane.style.zIndex = '400';

        // Pane 3: Linhas e Vias Operacionais - zIndex 450
        const linePane = this.map.createPane('paneOperationalLines');
        linePane.style.zIndex = '450';

        // Pane 4: Pontos Operacionais Individuais - zIndex 500
        const pointPane = this.map.createPane('paneOperationalPoints');
        pointPane.style.zIndex = '500';

        // Pane 5: Marcadores Agrupados / Clusters - zIndex 600
        const clusterPane = this.map.createPane('paneOperationalClusters');
        clusterPane.style.zIndex = '600';
    }

    initPersistence() {
        let timeoutId;
        const salvarVisao = () => {
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                try {
                    const c = this.map.getCenter();
                    const z = this.map.getZoom();
                    localStorage.setItem('ide_map_view', JSON.stringify({ lat: c.lat, lng: c.lng, zoom: z }));
                } catch (e) {}
            }, 400);
        };

        this.map.on('moveend', salvarVisao);
        this.map.on('zoomend', salvarVisao);
    }

    initBaseMaps() {
        // Inicializa os mapas base oficiais ArcGIS Online com acesso livre (sem bloqueio de rede)
        const urlGray = (IDEConfig.mapa.basemaps && IDEConfig.mapa.basemaps.esri_gray) || 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
        const urlStreet = (IDEConfig.mapa.basemaps && IDEConfig.mapa.basemaps.street) || 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}';
        const urlSat = (IDEConfig.mapa.basemaps && IDEConfig.mapa.basemaps.satelite) || 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
        const urlTopo = (IDEConfig.mapa.basemaps && IDEConfig.mapa.basemaps.topo) || 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}';

        this.baseLayers = {
            'Esri Tons de Cinza (Padrão)': L.tileLayer(urlGray, {
                maxZoom: 16,
                attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ'
            }),
            'Ruas (Esri)': L.tileLayer(urlStreet, {
                maxZoom: 19,
                attribution: '&copy; Esri &mdash; Source: Esri, DeLorme, NAVTEQ, USGS, Intermap, iPC, NRCAN, METI, TomTom'
            }),
            'Satélite (Esri)': L.tileLayer(urlSat, {
                maxZoom: 19,
                attribution: 'Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP'
            }),
            'Topográfico (Esri)': L.tileLayer(urlTopo, {
                maxZoom: 19,
                attribution: 'Tiles &copy; Esri &mdash; Source: Esri, DeLorme, NAVTEQ, TomTom, Intermap, iPC, USGS, FAO, NPS, NRCAN, GeoBase, IGN, Kadaster NL, Ordnance Survey, Esri Japan, METI, Esri China (Hong Kong)'
            })
        };

        // Adiciona o mapa 'Esri Tons de Cinza (Padrão)' como padrão inicial ativo
        this.currentBaseLayer = this.baseLayers['Esri Tons de Cinza (Padrão)'].addTo(this.map);

        // Adiciona o controle de camadas padrão do Leaflet para o basemap no canto superior direito
        L.control.layers(this.baseLayers, null, { position: 'topright' }).addTo(this.map);
    }

    // --- Buscador Cartográfico de Endereços e Coordenadas ---

    async buscarLocalizacao(entrada) {
        const texto = entrada.trim();
        if (!texto) return { sucesso: false, mensagem: 'Digite um endereço ou coordenadas.' };

        // 1. Tentar detectar formato de coordenadas numéricas (ex: "-3.7319, -38.5267" ou "-3.7319 -38.5267")
        const regexCoord = /^\s*(-?\d+(\.\d+)?)\s*[,;\s]\s*(-?\d+(\.\d+)?)\s*$/;
        const match = texto.match(regexCoord);

        if (match) {
            const lat = parseFloat(match[1]);
            const lng = parseFloat(match[3]);

            if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
                this._definirMarcadorBusca([lat, lng], `<b>Coordenadas Geográficas</b><br>Lat: ${lat.toFixed(6)}<br>Lng: ${lng.toFixed(6)}`);
                this.map.setView([lat, lng], 15);
                return { sucesso: true, tipo: 'coordenada', lat, lng, descricao: `${lat.toFixed(5)}, ${lng.toFixed(5)}` };
            }
        }

        // 2. Geocodificação Nominatim (Priorizando Ceará / Brasil)
        try {
            const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(texto)}&viewbox=-41.5,-2.7,-37.2,-7.9&bounded=0&countrycodes=br&limit=1`;
            const res = await fetch(url, { headers: { 'Accept-Language': 'pt-BR' } });
            if (!res.ok) throw new Error('Serviço de busca indisponível');
            const resultados = await res.json();

            if (resultados && resultados.length > 0) {
                const item = resultados[0];
                const lat = parseFloat(item.lat);
                const lng = parseFloat(item.lon);

                this._definirMarcadorBusca([lat, lng], `<b>Local Encontrado</b><br><span class="text-xs">${item.display_name}</span>`);

                if (item.boundingbox) {
                    this.map.fitBounds([
                        [parseFloat(item.boundingbox[0]), parseFloat(item.boundingbox[2])],
                        [parseFloat(item.boundingbox[1]), parseFloat(item.boundingbox[3])]
                    ], { maxZoom: 16 });
                } else {
                    this.map.setView([lat, lng], 15);
                }

                return { sucesso: true, tipo: 'endereco', lat, lng, descricao: item.display_name };
            } else {
                return { sucesso: false, mensagem: 'Nenhum local ou endereço encontrado.' };
            }
        } catch (e) {
            console.error('[MapCore] Erro na busca:', e);
            return { sucesso: false, mensagem: 'Falha ao consultar serviço geocodificador.' };
        }
    }

    _definirMarcadorBusca(latlng, htmlConteudo) {
        if (this.marcadorBusca) {
            this.map.removeLayer(this.marcadorBusca);
        }

        const iconePino = L.divIcon({
            className: 'custom-search-pin',
            html: `
                <div class="relative flex items-center justify-center">
                    <span class="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-brand-orange opacity-75"></span>
                    <div class="relative w-8 h-8 rounded-full bg-brand-orange text-white flex items-center justify-center shadow-2xl border-2 border-white">
                        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"></path></svg>
                    </div>
                </div>
            `,
            iconSize: [32, 32],
            iconAnchor: [16, 32],
            popupAnchor: [0, -32]
        });

        this.marcadorBusca = L.marker(latlng, { icon: iconePino }).addTo(this.map);
        this.marcadorBusca.bindPopup(htmlConteudo).openPopup();
    }

    limparBusca() {
        if (this.marcadorBusca) {
            this.map.removeLayer(this.marcadorBusca);
            this.marcadorBusca = null;
        }
    }

    getMap() {
        return this.map;
    }
}
