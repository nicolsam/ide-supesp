import { IDEConfig } from '../config/app-config.js';
import { LocalLayerSource } from '../data/local-layer-source.js';

/** LayerManager: orchestration and shared state. Feature modules load before bootstrap. */
export class LayerManager {
    constructor(mapCore) {
        this.map = mapCore.getMap();
        this.camadasInstancias = {};
        this.elementosSelecionados = new Map();
        this.filtroAtivo = null;
        this.onSelectionChange = null; // Callback para UI

        // Grupo Mestre de Clusterização para Agrupamento Inteligente por Escala
        this.clusterGroup = L.markerClusterGroup({
            clusterPane: 'paneOperationalClusters',
            spiderfyOnMaxZoom: true,
            showCoverageOnHover: false,
            zoomToBoundsOnClick: true,
            maxClusterRadius: 36,
            spiderLegPolylineOptions: { weight: 2.0, color: '#f97316', opacity: 0.85 },
            iconCreateFunction: (cluster) => {
                const count = cluster.getChildCount();
                let size = 32;
                let badgeClass = 'cluster-badge-small';
                if (count >= 12) {
                    size = 40;
                    badgeClass = 'cluster-badge-large';
                } else if (count >= 5) {
                    size = 36;
                    badgeClass = 'cluster-badge-medium';
                }
                return L.divIcon({
                    html: `<div class="cluster-badge ${badgeClass}" style="width: ${size}px; height: ${size}px; font-size: ${size >= 40 ? 12 : 11}px;">
                               <span>${count}</span>
                           </div>`,
                    className: 'custom-cluster-icon',
                    iconSize: [size, size],
                    iconAnchor: [size / 2, size / 2]
                });
            }
        });
        this.map.addLayer(this.clusterGroup);

        // Ajuste de simbologia dinâmico ao alterar o nível de zoom
        this.map.on('zoomend', () => {
            this.atualizarEscalaSimbologia();
        });

        // Configurações Raster Planet / Brasil M.A.I.S.
        this.planetLayer = null;
        const cfgRaster = (typeof IDEConfig !== 'undefined' && IDEConfig.raster) ? IDEConfig.raster : (typeof window !== 'undefined' && window.IDEConfig ? window.IDEConfig.raster : null);
        this.mosaicoPlanetAtivo = cfgRaster ? cfgRaster.mosaicoPadrao : 'planet_medres_normalized_analytic_2026-08_mosaic';
        this.opacidadePlanet = 1.0;
        this.isPlanetAtivo = false;

        // Camadas Raster Externas Georreferenciadas (GeoTIFF, World Files, etc.)
        this.camadasRasterExternas = {};
        this.initProj4Defs();
    }

    // Inicializa carregando as camadas nativas (config.js)

    async initLayers() {
        const promises = [];
        IDEConfig.camadas.pontos.forEach(c => promises.push(this.carregarCamada(c, true)));
        IDEConfig.camadas.poligonos.forEach(c => promises.push(this.carregarCamada(c, false)));
        await Promise.allSettled(promises);
        this.restaurarEstadoCamadas();
        this.atualizarEscalaSimbologia();
    }

    async carregarCamada(config, isPonto) {
        try {
            const dados = await LocalLayerSource.load(config);

            if (isPonto) {
                const subGroup = L.featureGroup.subGroup(this.clusterGroup);
                subGroup._allMarkers = [];
                subGroup._isPointLayer = true;

                const geoJsonLayer = L.geoJSON(dados, {
                    pointToLayer: (f, ll) => {
                        const baseSize = config.tamanho || 24;
                        const cor = config.cor;
                        const pesoBorda = config.pesoBorda || 1.8;
                        const isComando = config.nivel === 'comando';

                        let marker;
                        if (config.icone && IDEConfig.icones[config.icone]) {
                            const iconHtml = `
                                <div class="marker-container flex items-center justify-center transition-all duration-200" style="color: ${cor}; width: ${baseSize}px; height: ${baseSize}px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.85));">
                                    <div class="w-full h-full flex items-center justify-center rounded-full" style="background: #ffffff; border: ${pesoBorda}px solid ${cor}; padding: ${isComando ? '4px' : '2.5px'}; box-shadow: 0 1px 4px rgba(0,0,0,0.5);">
                                        ${IDEConfig.icones[config.icone]}
                                    </div>
                                </div>`;
                            marker = L.marker(ll, {
                                pane: 'paneOperationalPoints',
                                icon: L.divIcon({ html: iconHtml, className: 'custom-div-icon', iconSize: [baseSize, baseSize], iconAnchor: [baseSize / 2, baseSize / 2] })
                            });
                            marker._baseSize = baseSize;
                            marker._config = config;
                            marker._isComando = isComando;
                        } else {
                            const radius = Math.max(5, Math.round(baseSize / 4));
                            marker = L.circleMarker(ll, {
                                pane: 'paneOperationalPoints',
                                radius: radius, fillColor: '#ffffff', color: cor, weight: pesoBorda, fillOpacity: 1, className: 'marker-shadow'
                            });
                            marker._baseRadius = radius;
                            marker._config = config;
                        }
                        marker._parentSubGroup = subGroup;
                        subGroup._allMarkers.push(marker);
                        return marker;
                    },
                    onEachFeature: (f, l) => this.configurarInteracao(l, f, config, isPonto)
                });

                geoJsonLayer.eachLayer(l => subGroup.addLayer(l));
                subGroup.ideConfig = config;
                this.camadasInstancias[config.id] = subGroup;
            } else {
                const layer = L.geoJSON(dados, {
                    pane: 'paneTerritorialPolygons',
                    style: () => ({
                        color: config.cor,
                        weight: config.weight || 2,
                        fillColor: config.fillColor || config.cor,
                        fillOpacity: config.fillOpacity !== undefined ? config.fillOpacity : 0.15,
                        opacity: 1
                    }),
                    onEachFeature: (f, l) => this.configurarInteracao(l, f, config, isPonto)
                });
                layer.ideConfig = config;
                this.camadasInstancias[config.id] = layer;
            }
            console.log(`[LayerManager] Camada carregada: ${config.nome}`);
        } catch(e) {
            console.error(`[LayerManager] Erro ao carregar ${config.arquivo}:`, e);
        }
    }

    // --- Módulo de Interoperabilidade ---

    // Adiciona uma camada local a partir de um File (GeoJSON, KML ou ZIP-Shapefile)

    alternarCamada(id, show) {
        if(!this.camadasInstancias[id]) return;

        if(show) {
            this.map.addLayer(this.camadasInstancias[id]);
            // Reajusta a escala da simbologia da nova camada
            this.atualizarEscalaSimbologia();
            // Se houver filtro ativo, reaplica para a nova camada ativada
            if (this.filtroAtivo) {
                this.filtrarCamadas(this.filtroAtivo);
            }
        } else {
            this.map.removeLayer(this.camadasInstancias[id]);
        }
        this.salvarEstadoCamadas();
    }

    salvarEstadoCamadas() {
        try {
            const ativas = [];
            for (let id in this.camadasInstancias) {
                if (this.map.hasLayer(this.camadasInstancias[id])) {
                    ativas.push(id);
                }
            }
            localStorage.setItem('ide_camadas_ativas', JSON.stringify(ativas));
        } catch (e) {
            console.warn('[LayerManager] Falha ao salvar estado das camadas:', e);
        }
    }

    restaurarEstadoCamadas() {
        const camadasPadrao = ['ais', 'bpm', 'p_bpm', 'del_seccional', 'p_del_sec'];
        try {
            const salvas = localStorage.getItem('ide_camadas_ativas');
            if (salvas) {
                const ativas = JSON.parse(salvas);
                if (Array.isArray(ativas) && ativas.length > 0) {
                    ativas.forEach(id => {
                        if (this.camadasInstancias[id]) {
                            this.map.addLayer(this.camadasInstancias[id]);
                            const checkbox = document.querySelector(`#label-${id} input[type="checkbox"]`);
                            if (checkbox) checkbox.checked = true;
                        }
                    });
                    return;
                }
            }
            // Padrão institucional: ativa as camadas essenciais de segurança pública
            camadasPadrao.forEach(id => {
                if (this.camadasInstancias[id]) {
                    this.map.addLayer(this.camadasInstancias[id]);
                    const checkbox = document.querySelector(`#label-${id} input[type="checkbox"]`);
                    if (checkbox) checkbox.checked = true;
                }
            });
        } catch(e) {
            console.warn('[LayerManager] Falha ao restaurar estado:', e);
            camadasPadrao.forEach(id => {
                if (this.camadasInstancias[id]) {
                    this.map.addLayer(this.camadasInstancias[id]);
                    const checkbox = document.querySelector(`#label-${id} input[type="checkbox"]`);
                    if (checkbox) checkbox.checked = true;
                }
            });
        }
    }

    atualizarEscalaSimbologia() {
        const zoom = this.map.getZoom();
        const cfg = IDEConfig.escalaSimbolos;
        let fator = 1.0;
        let minSize = 18;

        if (cfg) {
            if (zoom <= cfg.zoomBaixo.maxZoom) {
                fator = cfg.zoomBaixo.fator;
                minSize = cfg.zoomBaixo.minSize;
            } else if (zoom <= cfg.zoomMedio.maxZoom) {
                fator = cfg.zoomMedio.fator;
                minSize = cfg.zoomMedio.minSize;
            } else {
                fator = cfg.zoomAlto.fator;
                minSize = cfg.zoomAlto.minSize;
            }
        }

        for (let id in this.camadasInstancias) {
            const layerGroup = this.camadasInstancias[id];
            if (!layerGroup || !layerGroup.ideConfig) continue;

            const list = layerGroup._allMarkers || [];
            const iterateLayers = list.length > 0 ? (fn) => list.forEach(fn) : (fn) => { if (layerGroup.eachLayer) layerGroup.eachLayer(fn); };

            iterateLayers(layer => {
                if (layer._baseSize) {
                    const newSize = Math.max(minSize, Math.round(layer._baseSize * fator));
                    const el = layer.getElement ? layer.getElement() : null;
                    if (el) {
                        el.style.width = `${newSize}px`;
                        el.style.height = `${newSize}px`;
                        el.style.marginLeft = `-${newSize / 2}px`;
                        el.style.marginTop = `-${newSize / 2}px`;
                        const container = el.querySelector('.marker-container');
                        if (container) {
                            container.style.width = `${newSize}px`;
                            container.style.height = `${newSize}px`;
                        }
                    }
                } else if (layer.setRadius && layer._baseRadius) {
                    const newRadius = Math.max(3, Math.round(layer._baseRadius * fator));
                    layer.setRadius(newRadius);
                }
            });
        }
    }

    // --- Módulo de Filtragem Territorial e de Atributos ---
}
