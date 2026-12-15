import { IDEConfig } from '../config/app-config.js';

/** LayerManager: print. */
export class LayerManagerPrint {
    ajustarSimbologiaImpressao(modoImpressao) {
        for (let id in this.camadasInstancias) {
            const layerGroup = this.camadasInstancias[id];
            if (!this.map.hasLayer(layerGroup)) continue;

            const config = layerGroup.ideConfig;
            if (!config) continue;

            const isPonto = IDEConfig.camadas.pontos.some(p => p.id === config.id) || layerGroup._isPointLayer;
            if (!isPonto) continue;

            const markers = layerGroup._allMarkers || [];
            const iterateFn = markers.length > 0 ? (fn) => markers.forEach(fn) : (fn) => { if (layerGroup.eachLayer) layerGroup.eachLayer(fn); };

            iterateFn(layer => {
                const isComando = layer._isComando || config.nivel === 'comando';
                const cor = config.cor;
                const pesoBorda = config.pesoBorda || 1.5;

                if (layer instanceof L.Marker && config.icone && IDEConfig.icones[config.icone]) {
                    let size;
                    if (modoImpressao) {
                        // Dimensões REDUZIDAS para a impressão no Relatório (para evitar sobreposição e facilitar leitura)
                        size = isComando ? 18 : (config.id.includes('pefoce') ? 16 : 13);
                    } else {
                        size = layer._baseSize || config.tamanho || 24;
                    }

                    const padding = modoImpressao ? (isComando ? '2px' : '1px') : (isComando ? '4px' : '2.5px');
                    const shadow = modoImpressao ? 'drop-shadow(0 0.5px 1.5px rgba(0,0,0,0.5))' : 'drop-shadow(0 2px 4px rgba(0,0,0,0.85))';
                    const borderW = modoImpressao ? 1.2 : pesoBorda;
                    const iconHtml = `
                        <div class="marker-container flex items-center justify-center transition-all duration-200" style="color: ${cor}; width: ${size}px; height: ${size}px; filter: ${shadow};">
                            <div class="w-full h-full flex items-center justify-center rounded-full" style="background: #ffffff; border: ${borderW}px solid ${cor}; padding: ${padding}; box-shadow: ${(!modoImpressao && isComando) ? `0 0 6px ${cor}` : '0 0.5px 2px rgba(0,0,0,0.35)'};">
                                ${IDEConfig.icones[config.icone]}
                            </div>
                        </div>`;

                    layer.setIcon(L.divIcon({
                        html: iconHtml,
                        className: 'custom-div-icon',
                        iconSize: [size, size],
                        iconAnchor: [size / 2, size / 2]
                    }));
                } else if (layer.setRadius && layer._baseRadius) {
                    const radius = modoImpressao ? Math.max(3, Math.round(layer._baseRadius * 0.6)) : layer._baseRadius;
                    layer.setRadius(radius);
                    if (layer.setStyle) layer.setStyle({ fillColor: '#ffffff', color: cor });
                }
            });
        }
    }

    /* =========================================================================
       MÓDULO DE DADOS ESPACIAIS RASTER: PROGRAMA BRASIL M.A.I.S. (PLANET / PF)
       ========================================================================= */

    /**
     * Retorna o template URL formatado para os tiles WMTS do mosaico Planet especificado.
     * @param {string} mosaicoId - ID do mosaico mensal analítico
     * @returns {string} URL do tile Leaflet ({z}/{x}/{y})
     */
}
