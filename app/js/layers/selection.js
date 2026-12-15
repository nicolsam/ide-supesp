import { IDEConfig } from '../config/app-config.js';

/** LayerManager: selection. */
export class LayerManagerSelection {
    configurarInteracao(layer, feature, config, isPonto) {
        if (!isPonto) {
            layer._baseStyle = {
                color: config.cor,
                weight: config.weight || 2,
                fillColor: config.fillColor || config.cor,
                fillOpacity: config.fillOpacity !== undefined ? config.fillOpacity : 0.15,
                opacity: 1
            };
        }

        const p = feature.properties || {};
        const attrPrincipal = this.identificarAtributoPrincipal(p, config);
        const nomeFeicao = attrPrincipal.valor;

        // Popover institucional completo com identificação do atributo principal (sem FID)
        layer.bindPopup(() => this.gerarPopupHTML(feature, config, isPonto), {
            className: 'ide-leaflet-popup',
            autoPan: true,
            offset: isPonto ? [0, -10] : [0, 0]
        });

        // Tooltip dinâmico com identificação completa e nome sem reticências (sem FID)
        layer.bindTooltip(`<div style="font-weight: 700; color: #ffffff; font-size: 11px; line-height: 1.25; word-break: break-word;"><span style="color: #6ee7b7; font-size: 9.5px; font-weight: 600; text-transform: uppercase;">${attrPrincipal.rotulo}:</span> ${nomeFeicao}</div>`, {
            direction: 'top',
            sticky: true,
            opacity: 0.95,
            className: 'ide-fid-tooltip'
        });

        // Interação de Clique para Popup e Seleção
        layer.on('click', (e) => {
            if (layer._isFilteredOut) return;
            L.DomEvent.stopPropagation(e);

            // Para polígonos: desmarca seleção anterior a menos que Shift/Ctrl esteja pressionado
            if (!isPonto && !e.originalEvent.shiftKey && !e.originalEvent.ctrlKey) {
                this.limparSelecao();
            }

            const uid = L.stamp(layer);
            this.elementosSelecionados.set(uid, {
                props: feature.properties,
                config: config,
                layer: layer,
                isPonto: isPonto
            });

            if (!isPonto) {
                if (layer.setStyle) {
                    layer.setStyle({
                        weight: Math.max((config.weight || 2) + 2, 4),
                        color: '#ffffff',
                        fillColor: config.fillColor || config.cor,
                        fillOpacity: (config.fillOpacity !== undefined ? config.fillOpacity : 0.15),
                        opacity: 1
                    });
                }
            } else {
                if (layer.setStyle) {
                    layer.setStyle({ radius: 9, color: config.cor, fillColor: '#ffffff', weight: 3 });
                }
                if (layer.getElement && layer.getElement()) {
                    layer.getElement().classList.add('selected-marker');
                }
            }

            if (this.onSelectionChange) this.onSelectionChange(this.elementosSelecionados);
        });

        // Efeitos de Hover: destacar apenas borda com traço contrastante, sem alterar fillOpacity (mantém preenchimento 100% uniforme)
        layer.on('mouseover', () => {
            if (layer._isFilteredOut) return;
            if (!isPonto && layer.setStyle && !this.elementosSelecionados.has(L.stamp(layer))) {
                layer.setStyle({
                    weight: Math.max((config.weight || 2) + 1.2, 3),
                    color: '#ffffff'
                });
            }
        });
        layer.on('mouseout', () => {
            if (layer._isFilteredOut) return;
            if (!isPonto && layer.setStyle && !this.elementosSelecionados.has(L.stamp(layer))) {
                if (layer._baseStyle) {
                    layer.setStyle(layer._baseStyle);
                } else {
                    layer.setStyle({
                        color: config.cor,
                        weight: config.weight || 2,
                        fillColor: config.fillColor || config.cor,
                        fillOpacity: config.fillOpacity !== undefined ? config.fillOpacity : 0.15,
                        opacity: 1
                    });
                }
            }
        });
    }

    limparSelecao() {
        this.elementosSelecionados.forEach((item) => {
            try {
                if (!item.isPonto) {
                    if (item.layer && item.layer.setStyle) {
                        if (item.layer._baseStyle) {
                            item.layer.setStyle(item.layer._baseStyle);
                        } else {
                            const cfg = item.config;
                            item.layer.setStyle({
                                weight: cfg.weight || 2,
                                color: cfg.cor,
                                fillColor: cfg.fillColor || cfg.cor,
                                fillOpacity: cfg.fillOpacity !== undefined ? cfg.fillOpacity : 0.15,
                                opacity: 1
                            });
                        }
                    }
                } else {
                    if (item.layer && item.layer.setStyle) {
                        item.layer.setStyle({
                            radius: Math.max(5, Math.round((item.config.tamanho || 24) / 4)),
                            color: item.config.cor,
                            fillColor: '#ffffff',
                            weight: item.config.pesoBorda || 1.8
                        });
                    }
                }
            } catch (err) {
                console.warn('[LayerManager] Erro ao limpar seleção de elemento:', err);
            }
        });
        this.elementosSelecionados.clear();

        document.querySelectorAll('.selected-marker').forEach(el => el.classList.remove('selected-marker'));

        if (this.onSelectionChange) this.onSelectionChange(this.elementosSelecionados);
    }

    // --- Módulo de Ajuste de Simbologia à Escala de Visualização ---

    filtrarCamadas(criterios) {
        // criterios: { risp: string|string[], ais: string|string[], forca: string, termo: string }
        const rispArray = Array.isArray(criterios.risp) ?
            criterios.risp.map(r => r.trim().toUpperCase()).filter(Boolean) :
            (criterios.risp ? [criterios.risp.trim().toUpperCase()] : []);

        const aisArray = Array.isArray(criterios.ais) ?
            criterios.ais.map(a => a.trim().toUpperCase()).filter(Boolean) :
            (criterios.ais ? [criterios.ais.trim().toUpperCase()] : []);

        const forcaAlvo = criterios.forca ? criterios.forca.trim().toUpperCase() : '';
        const termoAlvo = criterios.termo ? criterios.termo.trim().toLowerCase() : '';

        if (!rispArray.length && !aisArray.length && !forcaAlvo && !termoAlvo) {
            this.limparFiltro();
            return { count: 0, bounds: null };
        }

        this.filtroAtivo = { risp: rispArray, ais: aisArray, forca: forcaAlvo, termo: termoAlvo };
        this.limparSelecao();

        let totalEncontrados = 0;
        const bounds = L.latLngBounds([]);

        const normalizar = (str) => {
            if (!str) return '';
            return String(str).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().trim();
        };

        for (let id in this.camadasInstancias) {
            const layerGroup = this.camadasInstancias[id];
            const config = layerGroup.ideConfig;
            if (!config || config.isWMS || !this.map.hasLayer(layerGroup)) continue;

            if (layerGroup._isPointLayer && layerGroup._allMarkers) {
                layerGroup._allMarkers.forEach(layer => {
                    const f = layer.feature;
                    if (!f) return;
                    const p = f.properties || {};

                    let match = true;

                    // 1. Filtro RISP
                    if (rispArray.length > 0) {
                        const rispVal = normalizar(p.nome_risp || p.lim_risp || p.risp);
                        if (!rispArray.some(r => rispVal.includes(normalizar(r)))) match = false;
                    }

                    // 2. Filtro AIS
                    if (match && aisArray.length > 0) {
                        const aisVal = normalizar(p.nome_ais || p.lim_ais || p.ais);
                        if (!aisArray.some(a => aisVal.includes(normalizar(a)))) match = false;
                    }

                    // 3. Filtro Força / Corporação
                    if (match && forcaAlvo) {
                        const forcaDef = IDEConfig.forcasSeguranca?.find(f => f.id === forcaAlvo);
                        if (forcaDef) {
                            const idMatch = forcaDef.prefixos.some(pre => config.id.toLowerCase().includes(pre));
                            const nomeMatch = normalizar(config.nome).includes(forcaAlvo);
                            const propsMatch = Object.values(p).some(val => normalizar(val).includes(forcaAlvo));
                            if (!idMatch && !nomeMatch && !propsMatch) match = false;
                        }
                    }

                    // 4. Filtro Termo
                    if (match && termoAlvo) {
                        const termoNorm = termoAlvo.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                        const textoCompleto = Object.values(p).join(' ').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                        if (!textoCompleto.includes(termoNorm)) match = false;
                    }

                    if (match) {
                        layer._isFilteredOut = false;
                        if (!layerGroup.hasLayer(layer)) {
                            layerGroup.addLayer(layer);
                        }
                        if (layer.setOpacity) layer.setOpacity(1);
                        bounds.extend(layer.getLatLng());
                        totalEncontrados++;
                    } else {
                        layer._isFilteredOut = true;
                        if (layerGroup.hasLayer(layer)) {
                            layerGroup.removeLayer(layer);
                        }
                    }
                });
            } else if (layerGroup.eachLayer) {
                layerGroup.eachLayer(layer => {
                    const f = layer.feature;
                    if (!f) return;
                    const p = f.properties || {};

                    let match = true;

                    // 1. Filtro RISP
                    if (rispArray.length > 0) {
                        const rispVal = normalizar(p.nome_risp || p.lim_risp || p.risp);
                        if (!rispArray.some(r => rispVal.includes(normalizar(r)))) match = false;
                    }

                    // 2. Filtro AIS
                    if (match && aisArray.length > 0) {
                        const aisVal = normalizar(p.nome_ais || p.lim_ais || p.ais);
                        if (!aisArray.some(a => aisVal.includes(normalizar(a)))) match = false;
                    }

                    // 3. Filtro Força / Corporação
                    if (match && forcaAlvo) {
                        const forcaDef = IDEConfig.forcasSeguranca?.find(f => f.id === forcaAlvo);
                        if (forcaDef) {
                            const idMatch = forcaDef.prefixos.some(pre => config.id.toLowerCase().includes(pre));
                            const nomeMatch = normalizar(config.nome).includes(forcaAlvo);
                            const propsMatch = Object.values(p).some(val => normalizar(val).includes(forcaAlvo));
                            if (!idMatch && !nomeMatch && !propsMatch) match = false;
                        }
                    }

                    // 4. Filtro Termo
                    if (match && termoAlvo) {
                        const termoNorm = termoAlvo.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                        const textoCompleto = Object.values(p).join(' ').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
                        if (!textoCompleto.includes(termoNorm)) match = false;
                    }

                    if (match) {
                        layer._isFilteredOut = false;
                        if (layer.setStyle) {
                            layer.setStyle({
                                color: config.cor,
                                weight: Math.max((config.weight || 2) + 1.5, 3),
                                fillColor: config.fillColor || config.cor,
                                fillOpacity: (config.fillOpacity !== undefined ? config.fillOpacity : 0.15),
                                opacity: 1
                            });
                        }
                        const el = layer.getElement ? layer.getElement() : null;
                        if (el) {
                            el.style.display = '';
                            el.style.pointerEvents = '';
                        }
                        if (layer.getBounds && layer.getBounds().isValid()) {
                            bounds.extend(layer.getBounds());
                        }
                        totalEncontrados++;
                    } else {
                        layer._isFilteredOut = true;
                        if (layer.setStyle) {
                            layer.setStyle({
                                opacity: 0,
                                fillOpacity: 0,
                                weight: 0
                            });
                        }
                        const el = layer.getElement ? layer.getElement() : null;
                        if (el) {
                            el.style.display = 'none';
                            el.style.pointerEvents = 'none';
                        }
                    }
                });
            }
        }

        if (bounds.isValid()) {
            this.map.fitBounds(bounds, { padding: [35, 35], maxZoom: 15 });
        }

        return { count: totalEncontrados, bounds: bounds };
    }

    limparFiltro() {
        this.filtroAtivo = null;

        for (let id in this.camadasInstancias) {
            const layerGroup = this.camadasInstancias[id];
            const config = layerGroup.ideConfig;
            if (!config || config.isWMS) continue;

            if (layerGroup._isPointLayer && layerGroup._allMarkers) {
                layerGroup._allMarkers.forEach(layer => {
                    layer._isFilteredOut = false;
                    if (!layerGroup.hasLayer(layer)) {
                        layerGroup.addLayer(layer);
                    }
                    if (layer.setOpacity) layer.setOpacity(1);
                    const el = layer.getElement ? layer.getElement() : null;
                    if (el) {
                        el.style.display = '';
                        el.style.pointerEvents = '';
                    }
                });
            } else if (layerGroup.eachLayer) {
                layerGroup.eachLayer(layer => {
                    layer._isFilteredOut = false;
                    if (layer.setStyle) {
                        if (layer._baseStyle) {
                            layer.setStyle(layer._baseStyle);
                        } else {
                            layer.setStyle({
                                color: config.cor,
                                weight: config.weight || 2,
                                fillColor: config.fillColor || config.cor,
                                fillOpacity: config.fillOpacity !== undefined ? config.fillOpacity : 0.15,
                                opacity: 1
                            });
                        }
                    }
                    const el = layer.getElement ? layer.getElement() : null;
                    if (el) {
                        el.style.display = '';
                        el.style.pointerEvents = '';
                    }
                });
            }
        }

        this.atualizarEscalaSimbologia();
        this.map.setView(IDEConfig.mapa.centroInicial, IDEConfig.mapa.zoomInicial);
    }

    // --- Módulo de Exportação / Downloads Preconizados na IDE-SUPESP ---
}
