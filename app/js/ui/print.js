import { IDEConfig } from '../config/app-config.js';

/** UIController: print. */
export class UIControllerPrint {
    setModoEnquadramento(modo) {
        this.modoEnquadramento = modo;
        const btnPaisagem = document.getElementById('btn-modo-paisagem');
        const btnRetrato = document.getElementById('btn-modo-retrato');
        const btnLivre = document.getElementById('btn-modo-livre');
        const containerAlturaLivre = document.getElementById('container-controle-altura-livre');
        const tagModo = document.getElementById('print-mode-tag');
        const frameDiv = document.getElementById('print-map-frame');

        // Resetar estilos dos botões de orientação
        [btnPaisagem, btnRetrato, btnLivre].forEach(btn => {
            if (!btn) return;
            btn.classList.remove('bg-brand-orange', 'text-white', 'shadow');
            btn.classList.add('text-emerald-300', 'hover:text-white', 'hover:bg-emerald-900/50');
        });

        if (containerAlturaLivre) {
            if (modo === 'livre') {
                containerAlturaLivre.classList.remove('hidden');
            } else {
                containerAlturaLivre.classList.add('hidden');
            }
        }

        const map = this.layerManager.map;
        const currentCenter = map.getCenter();
        const currentZoom = map.getZoom();

        if (modo === 'paisagem') {
            if (btnPaisagem) {
                btnPaisagem.classList.add('bg-brand-orange', 'text-white', 'shadow');
                btnPaisagem.classList.remove('text-emerald-300', 'hover:bg-emerald-900/50');
            }
            if (frameDiv) {
                frameDiv.style.width = '190mm';
                frameDiv.style.height = '115mm';
                frameDiv.style.margin = '1mm auto 2mm auto';
            }
            if (tagModo) {
                tagModo.innerText = 'Paisagem (190 x 115 mm)';
            }
        } else if (modo === 'retrato') {
            if (btnRetrato) {
                btnRetrato.classList.add('bg-brand-orange', 'text-white', 'shadow');
                btnRetrato.classList.remove('text-emerald-300', 'hover:bg-emerald-900/50');
            }
            if (frameDiv) {
                frameDiv.style.width = '140mm';
                frameDiv.style.height = '145mm';
                frameDiv.style.margin = '1mm auto 2mm auto';
            }
            if (tagModo) {
                tagModo.innerText = 'Retrato (140 x 145 mm)';
            }
        } else if (modo === 'livre') {
            if (btnLivre) {
                btnLivre.classList.add('bg-brand-orange', 'text-white', 'shadow');
                btnLivre.classList.remove('text-emerald-300', 'hover:bg-emerald-900/50');
            }
            const altura = this.alturaLivreMm || 115;
            if (frameDiv) {
                frameDiv.style.width = '190mm';
                frameDiv.style.height = `${altura}mm`;
                frameDiv.style.margin = '1mm auto 2mm auto';
            }
            if (tagModo) {
                tagModo.innerText = `Ajuste Livre (190 x ${altura} mm)`;
            }
        }

        // Forçar Leaflet a atualizar seu tamanho para o novo frame e manter o centro visual
        setTimeout(() => {
            map.invalidateSize({ animate: false });
            map.setView(currentCenter, currentZoom, { animate: false });
            this.atualizarDecoracoesImpressao();
        }, 60);
    }

    ajustarAlturaLivre(val) {
        const altura = parseInt(val, 10);
        if (isNaN(altura)) return;
        this.alturaLivreMm = altura;

        const label = document.getElementById('label-altura-livre');
        if (label) label.innerText = `${altura} mm`;

        const tagModo = document.getElementById('print-mode-tag');
        if (tagModo && this.modoEnquadramento === 'livre') {
            tagModo.innerText = `Ajuste Livre (190 x ${altura} mm)`;
        }

        const frameDiv = document.getElementById('print-map-frame');
        if (frameDiv && this.modoEnquadramento === 'livre') {
            const map = this.layerManager.map;
            const currentCenter = map.getCenter();
            const currentZoom = map.getZoom();

            frameDiv.style.height = `${altura}mm`;
            map.invalidateSize({ animate: false });
            map.setView(currentCenter, currentZoom, { animate: false });
            this.atualizarDecoracoesImpressao();
        }
    }

    entrarModoImpressao() {
        const map = this.layerManager.map;
        const currentCenter = map.getCenter();
        const currentZoom = map.getZoom();

        // Limpa seleção pontual para garantir que o relatório processe todas as feições ativas
        this.layerManager.limparSelecao();

        document.body.classList.add('modo-impressao');
        this.toggleSidebar(false);
        this.setModoEnquadramento(this.modoEnquadramento || 'paisagem');

        // Reduz simbologia para relatório oficial A4 (facilita leitura e evita sobreposição)
        this.layerManager.ajustarSimbologiaImpressao(true);

        setTimeout(() => {
            map.invalidateSize({ animate: false });
            map.setView(currentCenter, currentZoom, { animate: false });
            this.atualizarDecoracoesImpressao();
        }, 120);
    }

    sairModoImpressao() {
        document.body.classList.remove('modo-impressao');
        this.layerManager.ajustarSimbologiaImpressao(false);

        const frameDiv = document.getElementById('print-map-frame');
        if (frameDiv) {
            frameDiv.style.width = '';
            frameDiv.style.height = '';
            frameDiv.style.margin = '';
        }

        const containerAlturaLivre = document.getElementById('container-controle-altura-livre');
        if (containerAlturaLivre) containerAlturaLivre.classList.add('hidden');

        this.toggleSidebar(true);

        setTimeout(() => {
            this.layerManager.map.invalidateSize({ animate: false });
        }, 150);
    }

    _getAtributoDefinidor(camadaNome, props) {
        if (!props) return 'fid';
        const nomeLower = (camadaNome || '').toLowerCase();
        if (nomeLower.includes('ais') || props.nome_ais) return 'nome_ais';
        if (nomeLower.includes('risp') || props.nome_risp) return 'nome_risp';
        if (nomeLower.includes('cia_bpm') || props.nome_cia_bpm) return 'nome_cia_bpm';
        if (nomeLower.includes('cia_bbm') || props['nome _cia_bbm'] || props.nome_cia_bbm) return props.nome_cia_bbm ? 'nome_cia_bbm' : 'nome _cia_bbm';
        if (nomeLower.includes('bpm') || props.nome_bpm) return 'nome_bpm';
        if (nomeLower.includes('bbm') || props.nome_bbm) return 'nome_bbm';
        if (nomeLower.includes('crpm') || props.nome_crpm) return 'nome_crpm';
        if (nomeLower.includes('crcbm') || props.nome_crcbm) return 'nome_crcbm';
        if (props.nome_dep_regional_pcce) return 'nome_dep_regional_pcce';
        if (props.nome_del_seccional_pcce) return 'nome_del_seccional_pcce';
        if (props.nome_delegacias_unid_atendimento) return 'nome_delegacias_unid_atendimento';
        if (props.nome_nucleo_pefoce) return 'nome_nucleo_pefoce';
        if (props.nm_unid) return 'nm_unid';
        if (props.nome) return 'nome';
        return 'fid';
    }

    _getFeicoesParaImpressao(boundsOverride) {
        const bounds = boundsOverride || this.layerManager.map.getBounds();
        const itens = [];

        // Captura todas as feições das camadas ativas dentro do enquadramento (ou que atendam ao filtro ativo)
        for (let id in this.layerManager.camadasInstancias) {
            const layerGroup = this.layerManager.camadasInstancias[id];
            const config = layerGroup.ideConfig;

            if (config && !config.isWMS && this.layerManager.map.hasLayer(layerGroup)) {
                if (layerGroup._isPointLayer && layerGroup._allMarkers) {
                    layerGroup._allMarkers.forEach(layer => {
                        if (itens.length >= 2500) return;
                        if (layer._isFilteredOut) return;

                        let intersects = false;
                        if (layer.getLatLng) {
                            intersects = bounds.contains(layer.getLatLng());
                        }

                        if (intersects && layer.feature) {
                            itens.push({
                                props: layer.feature.properties,
                                config: config,
                                layer: layer,
                                isPonto: true
                            });
                        }
                    });
                } else if (layerGroup.eachLayer) {
                    layerGroup.eachLayer(layer => {
                        if (itens.length >= 2500) return;
                        if (layer._isFilteredOut) return;

                        let intersects = false;
                        if (layer.getBounds && layer.getBounds().isValid()) {
                            intersects = bounds.intersects(layer.getBounds());
                        } else if (layer.getLatLng) {
                            intersects = bounds.contains(layer.getLatLng());
                        }

                        if (intersects && layer.feature) {
                            itens.push({
                                props: layer.feature.properties,
                                config: config,
                                layer: layer,
                                isPonto: false
                            });
                        }
                    });
                }
            }
        }
        return itens;
    }

    atualizarDecoracoesImpressao() {
        const hoje = new Date();
        const dia = String(hoje.getDate()).padStart(2, '0');
        const mes = String(hoje.getMonth() + 1).padStart(2, '0');
        const ano = hoje.getFullYear();
        const dataFormatada = `${dia}/${mes}/${ano}`;

        let filtroTexto = 'Geral / Sem Filtro Territorial';
        if (this.layerManager.filtroAtivo) {
            const f = this.layerManager.filtroAtivo;
            const partes = [];
            if (f.risp && f.risp.length) partes.push(Array.isArray(f.risp) ? f.risp.join(', ') : f.risp);
            if (f.ais && f.ais.length) partes.push(Array.isArray(f.ais) ? f.ais.join(', ') : f.ais);
            if (f.forca) partes.push(`Força: ${f.forca}`);
            if (f.termo) partes.push(`Termo: "${f.termo}"`);
            filtroTexto = partes.join(' | ') || 'Filtro Ativo';
        }

        document.querySelectorAll('.print-footer-data').forEach(el => el.innerText = dataFormatada);
        document.querySelectorAll('.print-footer-emissao').forEach(el => el.innerText = dataFormatada);
        document.querySelectorAll('.print-footer-filtro').forEach(el => el.innerText = filtroTexto);

        // Atualizar escala gráfica métrica fracionada na impressão
        const scaleLine = document.querySelector('.leaflet-control-scale-line');
        if (scaleLine) {
            const rawText = scaleLine.innerText.trim();
            const match = rawText.match(/^([\d.,]+)\s*([a-zA-Z]+)$/);
            if (match) {
                const numVal = parseFloat(match[1].replace(',', '.'));
                const unit = match[2];
                const midVal = (numVal / 2);
                const formatNum = n => Number.isInteger(n) ? n : n.toFixed(1).replace('.', ',');

                const midEl = document.getElementById('print-scale-mid');
                const maxEl = document.getElementById('print-scale-max');
                const barEl = document.getElementById('print-scale-bar-display');
                const ticksEl = document.getElementById('print-scale-ticks-display');
                const textEl = document.getElementById('print-scale-text-display');

                if (midEl) midEl.innerText = formatNum(midVal);
                if (maxEl) maxEl.innerText = `${formatNum(numVal)} ${unit}`;
                const barWidth = Math.max(80, Math.min(130, scaleLine.offsetWidth || 96));
                if (barEl) barEl.style.width = `${barWidth}px`;
                if (ticksEl) ticksEl.style.width = `${barWidth}px`;
                if (textEl) textEl.innerText = `Escala: ${rawText}`;
            }
        }

        // Construir Legenda Cartográfica das Camadas Ativas com Fundo Branco Padronizado
        const legendContainer = document.getElementById('print-legend-content');
        const pontosAtivos = [];
        const poligonosAtivos = [];
        const todasAtivas = [];

        for (let id in this.layerManager.camadasInstancias) {
            const layerGroup = this.layerManager.camadasInstancias[id];
            if (this.layerManager.map.hasLayer(layerGroup)) {
                const cfg = layerGroup.ideConfig;
                if (!cfg) continue;
                todasAtivas.push(cfg);
                const isPonto = IDEConfig.camadas.pontos.some(p => p.id === cfg.id);
                if (isPonto) {
                    pontosAtivos.push(cfg);
                } else {
                    poligonosAtivos.push(cfg);
                }
            }
        }

        let legendaHTML = '';
        if (pontosAtivos.length > 0) {
            legendaHTML += `<div style="font-size: 7px; font-weight: 800; color: #15803d; margin-top: 1px; margin-bottom: 2px; text-transform: uppercase; border-bottom: 0.5px solid #cbd5e1; padding-bottom: 1px;">Unidades (Pontos)</div>`;
            pontosAtivos.forEach(cfg => {
                const iconSvg = (cfg.icone && IDEConfig.icones[cfg.icone]) ? IDEConfig.icones[cfg.icone] : '';
                legendaHTML += `
                    <div style="display:flex; align-items:center; gap: 4px; font-size: 7.5px; line-height: 1.1; margin-bottom: 2.5px;">
                        <div style="width: 14px; height: 14px; border-radius: 50%; background: #ffffff; border: 1.5px solid ${cfg.cor}; color: ${cfg.cor}; display: flex; align-items: center; justify-content: center; padding: 1.5px; flex-shrink: 0; box-shadow: 0 0.5px 2px rgba(0,0,0,0.25);">
                            ${iconSvg}
                        </div>
                        <span style="font-weight: 600; color: #1e293b; word-break: break-word; max-width: 190px;">${cfg.nome}</span>
                    </div>`;
            });
        }
        if (poligonosAtivos.length > 0) {
            legendaHTML += `<div style="font-size: 7px; font-weight: 800; color: #c2410c; margin-top: 4px; margin-bottom: 2px; text-transform: uppercase; border-bottom: 0.5px solid #cbd5e1; padding-bottom: 1px;">Polígonos (Áreas)</div>`;
            poligonosAtivos.forEach(cfg => {
                legendaHTML += `
                    <div style="display:flex; align-items:center; gap: 4px; font-size: 7.5px; line-height: 1.1; margin-bottom: 2.5px;">
                        <div style="width: 15px; height: 9px; background: ${cfg.fillColor || cfg.cor}; border: ${Math.min(cfg.weight || 2, 2.5)}px solid ${cfg.cor}; opacity: 0.9; border-radius: 1px; flex-shrink: 0; box-shadow: 0 0.5px 1.5px rgba(0,0,0,0.25);"></div>
                        <span style="font-weight: 600; color: #1e293b; word-break: break-word; max-width: 190px;">${cfg.nome}</span>
                    </div>`;
            });
        }

        if (legendContainer) {
            legendContainer.innerHTML = legendaHTML || '<span style="font-size: 7px; color: #666; font-style: italic;">Nenhuma camada ativa</span>';
        }

        // Feições visíveis no enquadramento
        const itens = this._getFeicoesParaImpressao();

        // Contagem de feições por ID de camada
        const countPorCamada = {};
        itens.forEach(item => {
            if (item.config && item.config.id) {
                countPorCamada[item.config.id] = (countPorCamada[item.config.id] || 0) + 1;
            }
        });

        // Construir itens agrupados de Pontos e Polígonos para o Resumo
        let itensPontosHTML = '';
        pontosAtivos.forEach(cfg => {
            const count = countPorCamada[cfg.id] || 0;
            const iconSvg = (cfg.icone && IDEConfig.icones[cfg.icone]) ? IDEConfig.icones[cfg.icone] : '';
            itensPontosHTML += `
                <div style="display: flex; align-items: center; justify-content: space-between; padding: 2px 5px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 3px;">
                    <div style="display: flex; align-items: center; gap: 5px; min-width: 0;">
                        <div style="width: 14px; height: 14px; border-radius: 50%; background: #ffffff; border: 1.5px solid ${cfg.cor}; color: ${cfg.cor}; display: flex; align-items: center; justify-content: center; padding: 1.5px; flex-shrink: 0;">
                            ${iconSvg}
                        </div>
                        <span style="font-weight: 600; color: #1e293b; word-break: break-word; font-size: 7.5px;">${cfg.nome}</span>
                    </div>
                    <span style="font-size: 7.5px; color: #047857; font-weight: 700; white-space: nowrap; margin-left: 6px;">${count} feição(ões)</span>
                </div>`;
        });

        let itensPoligonosHTML = '';
        poligonosAtivos.forEach(cfg => {
            const count = countPorCamada[cfg.id] || 0;
            itensPoligonosHTML += `
                <div style="display: flex; align-items: center; justify-content: space-between; padding: 2px 5px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 3px;">
                    <div style="display: flex; align-items: center; gap: 5px; min-width: 0;">
                        <div style="width: 14px; height: 9px; background: ${cfg.fillColor || cfg.cor}; border: ${Math.min(cfg.weight || 2, 2.5)}px solid ${cfg.cor}; opacity: 0.9; border-radius: 1px; flex-shrink: 0;"></div>
                        <span style="font-weight: 600; color: #1e293b; word-break: break-word; font-size: 7.5px;">${cfg.nome}</span>
                    </div>
                    <span style="font-size: 7.5px; color: #c2410c; font-weight: 700; white-space: nowrap; margin-left: 6px;">${count} feição(ões)</span>
                </div>`;
        });

        const summaryEl = document.getElementById('print-sheet-1-summary');
        if (summaryEl) {
            summaryEl.innerHTML = `
                <div style="padding: 3px 6px; background: #f8fafc; border: 1.5px solid #000; border-radius: 4px; font-size: 7.5px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #cbd5e1; padding-bottom: 1.5px; margin-bottom: 2px;">
                        <span style="font-weight: 800; font-size: 8px; text-transform: uppercase; color: #ea580c; letter-spacing: 0.5px;">
                            Camadas no Enquadramento (${todasAtivas.length} camada(s) ativas &bull; ${itens.length} feições no recorte)
                        </span>
                        <span style="color: #475569; font-size: 7px;">
                            <b>Sistema Geodésico:</b> SIRGAS 2000 / WGS 84 &bull; <b>Cartografia Oficial:</b> IDE-SUPESP / DIESP
                        </span>
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
                        <div>
                            <div style="font-weight: 800; font-size: 7.5px; color: #065f46; text-transform: uppercase; margin-bottom: 1.5px; display: flex; align-items: center; gap: 4px;">
                                <span>● Unidades Operacionais (Pontos)</span>
                                <span style="font-weight: normal; color: #64748b; font-size: 7px;">(${pontosAtivos.length})</span>
                            </div>
                            <div style="display: flex; flex-direction: column; gap: 1.5px;">
                                ${itensPontosHTML || '<span style="color: #94a3b8; font-style: italic; font-size: 7px; padding: 1px 3px;">Nenhuma unidade de ponto ativa</span>'}
                            </div>
                        </div>
                        <div>
                            <div style="font-weight: 800; font-size: 7.5px; color: #9a3412; text-transform: uppercase; margin-bottom: 1.5px; display: flex; align-items: center; gap: 4px;">
                                <span>■ Polígonos Territoriais (Áreas)</span>
                                <span style="font-weight: normal; color: #64748b; font-size: 7px;">(${poligonosAtivos.length})</span>
                            </div>
                            <div style="display: flex; flex-direction: column; gap: 1.5px;">
                                ${itensPoligonosHTML || '<span style="color: #94a3b8; font-style: italic; font-size: 7px; padding: 1px 3px;">Nenhum polígono territorial ativo</span>'}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }

        return { itens, dataFormatada, filtroTexto };
    }

    executarImpressao() {
        // 1. Atualizar decorações da Folha 1
        const { itens, dataFormatada, filtroTexto } = this.atualizarDecoracoesImpressao();

        // 2. Paginação das Tabelas de Atributos em Folhas Subsequentes (se houver dados)
        const additionalSheetsContainer = document.getElementById('print-additional-sheets');
        if (additionalSheetsContainer) additionalSheetsContainer.innerHTML = '';

        const chunks = [];
        if (itens.length > 0) {
            const agrupados = {};
            itens.forEach(item => {
                if (!agrupados[item.config.nome]) agrupados[item.config.nome] = [];
                agrupados[item.config.nome].push(item.props);
            });

            for (let camadaNome in agrupados) {
                const listaProps = agrupados[camadaNome];
                const attrPrincipal = this._getAtributoDefinidor(camadaNome, listaProps[0]);

                // ORDENAÇÃO DAS LINHAS: Alfanumérica natural pelo atributo definidor da camada
                listaProps.sort((a, b) => {
                    const valA = a[attrPrincipal] !== null && a[attrPrincipal] !== undefined ? String(a[attrPrincipal]).trim() : '';
                    const valB = b[attrPrincipal] !== null && b[attrPrincipal] !== undefined ? String(b[attrPrincipal]).trim() : '';

                    const cmp = valA.localeCompare(valB, 'pt-BR', { numeric: true, sensitivity: 'base' });
                    if (cmp !== 0) return cmp;

                    const fidA = Number(a.fid !== undefined ? a.fid : (a.FID !== undefined ? a.FID : 0));
                    const fidB = Number(b.fid !== undefined ? b.fid : (b.FID !== undefined ? b.FID : 0));
                    return fidA - fidB;
                });

                // ORDENAÇÃO E PADRONIZAÇÃO DAS COLUNAS
                const todasChaves = new Set();
                listaProps.forEach(p => {
                    Object.keys(p).forEach(k => {
                        if (!IDEConfig.camposIgnorados.includes(k.toLowerCase())) {
                            todasChaves.add(k);
                        }
                    });
                });

                const ordemPrioridade = [
                    'nm_unid', 'nome', 'nome_ais', 'nome_risp', 'lim_risp', 'lim_ais',
                    'nome_crpm', 'nome_bpm', 'nome_cia_bpm', 'nome_crcbm', 'nome_bbm', 'nome_cia_bbm',
                    'nome_dep_regional_pcce', 'nome_del_seccional_pcce', 'nome_delegacias_unid_atendimento',
                    'nome_nucleo_pefoce', 'endereco', 'area_km2', 'pop_2025'
                ];

                const chaves = Array.from(todasChaves).sort((a, b) => {
                    const aL = a.toLowerCase();
                    const bL = b.toLowerCase();
                    if (aL === 'fid') return -1;
                    if (bL === 'fid') return 1;
                    if (a === attrPrincipal) return -1;
                    if (b === attrPrincipal) return 1;

                    const idxA = ordemPrioridade.indexOf(aL);
                    const idxB = ordemPrioridade.indexOf(bL);
                    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
                    if (idxA !== -1) return -1;
                    if (idxB !== -1) return 1;
                    return a.localeCompare(b, 'pt-BR');
                });

                const chunkSize = 51;
                for (let i = 0; i < listaProps.length; i += chunkSize) {
                    const fatia = listaProps.slice(i, i + chunkSize);

                    let tableHTML = `
                        <div style="margin-bottom: 4px;">
                            <table style="width: 100%; border-collapse: collapse; font-size: 7.5px; line-height: 1.15;">
                                <thead>
                                    <tr style="background-color: #f1f5f9;">
                    `;
                    chaves.forEach(k => {
                        if (k.toLowerCase() === 'fid') {
                            tableHTML += `<th style="border: 1.5px solid #000; padding: 2px 4px; text-align: center; background-color: #ffedd5; color: #c2410c; font-weight: 900; width: 42px;">FID</th>`;
                        } else if (k === attrPrincipal) {
                            tableHTML += `<th style="border: 1.5px solid #1b6b52; padding: 2px 4px; text-align: left; background-color: #ecfdf5; color: #065f46; font-weight: 800;">${this.formatarLabel(k)}</th>`;
                        } else {
                            tableHTML += `<th style="border: 1px solid #94a3b8; padding: 2px 4px; text-align: left;">${this.formatarLabel(k)}</th>`;
                        }
                    });
                    tableHTML += `</tr></thead><tbody>`;

                    fatia.forEach(props => {
                        tableHTML += `<tr>`;
                        chaves.forEach(k => {
                            let val = props[k] !== null && props[k] !== undefined ? props[k] : '-';
                            if (k.toLowerCase() === 'area_km2' && !isNaN(val) && val !== '-') {
                                val = `${Number(val).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} km²`;
                            } else if (k.toLowerCase() === 'pop_2025' && !isNaN(val) && val !== '-') {
                                val = `${Number(val).toLocaleString('pt-BR')} hab.`;
                            }

                            if (k.toLowerCase() === 'fid') {
                                tableHTML += `<td style="border: 1px solid #cbd5e1; padding: 1.6px 4px; text-align: center; font-weight: 800; color: #ea580c; background-color: #fff7ed;">#${val}</td>`;
                            } else if (k === attrPrincipal) {
                                tableHTML += `<td style="border: 1px solid #cbd5e1; padding: 1.6px 4px; font-weight: 700; color: #0f172a; background-color: #f0fdf4;">${val}</td>`;
                            } else {
                                tableHTML += `<td style="border: 1px solid #cbd5e1; padding: 1.6px 4px;">${val}</td>`;
                            }
                        });
                        tableHTML += `</tr>`;
                    });
                    tableHTML += `</tbody></table></div>`;

                    chunks.push({
                        camadaNome: camadaNome,
                        inicio: i + 1,
                        fim: i + fatia.length,
                        total: listaProps.length,
                        tableHTML: tableHTML
                    });
                }
            }
        }

        const totalSheets = 1 + chunks.length;
        const page1NumberEl = document.getElementById('print-page-1-number');
        if (page1NumberEl) page1NumberEl.innerText = `Folha 1 de ${totalSheets}`;

        if (additionalSheetsContainer && chunks.length > 0) {
            chunks.forEach((chunk, index) => {
                const sheetNumber = index + 2;
                const sheetDiv = document.createElement('div');
                sheetDiv.className = 'print-sheet print-sheet-subsequent';
                sheetDiv.innerHTML = `
                    <div class="w-full">
                        <div class="print-header flex items-center justify-center gap-8 border-b-2 border-black pb-2 mb-2">
                            <img src="assets/images/DIESP_nano_v3.jpg" alt="Logo DIESP" class="h-10 w-auto object-contain">
                            <div class="h-8 w-[1px] bg-gray-300"></div>
                            <img src="assets/images/Logo_supesp.png" alt="Logo SUPESP" class="h-9 w-auto object-contain">
                            <div class="h-8 w-[1px] bg-gray-300"></div>
                            <img src="assets/images/Logo_governo%20estado.png" alt="Governo do Estado do Ceará" class="h-9 w-auto object-contain">
                        </div>

                        <div class="mb-2">
                            <h3 class="text-[11px] font-black text-orange-600 uppercase tracking-wide">
                                Tabela de Atributos Cartográficos - ${chunk.camadaNome}
                            </h3>
                            <p class="text-[8.5px] text-gray-600 font-semibold">(Registros ${chunk.inicio} a ${chunk.fim} de ${chunk.total})</p>
                        </div>

                        ${chunk.tableHTML}
                    </div>

                    <div class="print-footer font-semibold text-[8px] border-t-2 border-black pt-2 mt-auto text-gray-800 flex justify-between items-end">
                        <div class="text-left leading-tight space-y-0.5">
                            <p class="font-bold text-gray-900 uppercase">GOVERNO DO ESTADO DO CEARÁ | SSPDS | SUPESP</p>
                            <p class="text-gray-800">Superintendência de Pesquisa e Estratégia de Segurança Pública (SUPESP)</p>
                            <p class="text-gray-700">Fonte: IDE-Supesp. Elaboração: Diretoria de Estratégia de Segurança Pública (DIESP/SUPESP)</p>
                        </div>
                        <div class="text-right leading-tight space-y-0.5 shrink-0">
                            <p><b>Emissão:</b> ${dataFormatada}</p>
                            <p><b>SRC:</b> WGS 84 / SIRGAS 2000 (EPSG:4326)</p>
                            <p><b>Filtro:</b> <span class="font-bold text-orange-700">${filtroTexto}</span></p>
                            <p class="font-black text-gray-900 mt-0.5">Folha ${sheetNumber} de ${totalSheets}</p>
                        </div>
                    </div>
                `;
                additionalSheetsContainer.appendChild(sheetDiv);
            });
        }

        // 3. Imprimir diretamente o que está na tela (WYSIWYG 100% fiel, sem recálculos ou desvios)
        setTimeout(() => {
            window.print();
        }, 150);
    }
}
