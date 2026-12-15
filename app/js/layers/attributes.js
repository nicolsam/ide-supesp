import { IDEConfig } from '../config/app-config.js';

/** LayerManager: attributes. */
export class LayerManagerAttributes {
    formatarLabel(campo) {
        if (!campo) return '';
        const kLow = String(campo).toLowerCase().trim();
        if (typeof IDEConfig !== 'undefined' && IDEConfig.dicionarioAtributos && IDEConfig.dicionarioAtributos[kLow]) {
            return IDEConfig.dicionarioAtributos[kLow];
        }
        return String(campo)
            .replace(/_/g, ' ')
            .replace(/\b\w/g, l => l.toUpperCase());
    }

    /**
     * Identifica com precisão o atributo principal de uma feição com base no nome e identificador da camada.
     * @param {object} props - Propriedades (atributos) da feição
     * @param {object} config - Configuração da camada
     * @returns {{ chave: string, rotulo: string, valor: string }}
     */

    identificarAtributoPrincipal(props, config) {
        if (!props || typeof props !== 'object') {
            return { chave: '', rotulo: 'Identificação', valor: (config && config.nome) || '-' };
        }

        const layerName = (config && config.nome) ? String(config.nome) : '';
        const layerId = (config && config.id) ? String(config.id) : '';

        // Limpeza de diacríticos para casamento de tokens
        const limparTexto = (txt) => {
            if (!txt) return '';
            return String(txt)
                .normalize('NFKD')
                .replace(/[\u0300-\u036f]/g, '')
                .toLowerCase();
        };

        const extrairTokens = (txt) => {
            const limpo = limparTexto(txt).replace(/[^a-z0-9]/g, ' ');
            const ignorar = new Set(['de', 'do', 'da', 'dos', 'das', 'em', 'no', 'na', 'para', 'com', 'por', 'supesp', '2026', 'policia', 'militar', 'civil', 'corpo', 'bombeiros']);
            return limpo.split(/\s+/).filter(t => t.length > 1 && !ignorar.has(t));
        };

        // Prioridade 1: Unidades operacionais pontuais (p_*) com nm_unid
        if (layerId.startsWith('p_') && props.nm_unid && String(props.nm_unid).trim() !== '') {
            return {
                chave: 'nm_unid',
                rotulo: this.formatarLabel('nm_unid'),
                valor: String(props.nm_unid).trim()
            };
        }

        const nameTokens = extrairTokens(layerName);
        const idTokens = extrairTokens(layerId.replace(/^p_/, ''));
        const todosTokens = Array.from(new Set([...nameTokens, ...idTokens]));

        const palavrasChaveFortes = new Set([
            'risp', 'ais', 'ciops', 'celula', 'celulas', 'nucleo', 'nucleos',
            'crpm', 'bpm', 'crcbm', 'bbm', 'cia', 'seccional', 'seccionais',
            'atendimento', 'pefoce', 'regional', 'departamento'
        ]);

        let melhorChave = null;
        let melhorPontuacao = -1;

        for (const [k, v] of Object.entries(props)) {
            if (!v || String(v).trim() === '') continue;
            const kLower = k.toLowerCase().trim();
            if (['fid', 'objectid', 'ogc_fid', 'id', 'shape_length', 'shape_area', 'geom', 'geometry'].includes(kLower)) {
                continue;
            }

            const kLimpo = limparTexto(k);
            let pontuacao = 0;

            const idStem = layerId.replace(/^p_/, '');
            if (idStem && kLimpo.includes(idStem)) {
                pontuacao += 45;
            }

            let tokensEncontrados = 0;
            for (const token of todosTokens) {
                if (kLimpo.includes(token)) {
                    tokensEncontrados++;
                    pontuacao += 20;
                    if (palavrasChaveFortes.has(token)) {
                        pontuacao += 30;
                    }
                }
            }

            if (tokensEncontrados > 1) {
                pontuacao += tokensEncontrados * 20;
            }

            if (['nm_unid', 'nome', 'name', 'nom', 'denominacao', 'rotulo'].includes(kLimpo)) {
                pontuacao += 25;
            } else if (kLimpo.startsWith('nome_') || kLimpo.startsWith('nm_')) {
                pontuacao += 15;
            }

            if (pontuacao > melhorPontuacao) {
                melhorPontuacao = pontuacao;
                melhorChave = k;
            }
        }

        if (melhorChave && melhorPontuacao > 0) {
            return {
                chave: melhorChave,
                rotulo: this.formatarLabel(melhorChave),
                valor: String(props[melhorChave]).trim()
            };
        }

        // Fallback para primeiro campo de texto representativo
        for (const [k, v] of Object.entries(props)) {
            const kLower = k.toLowerCase().trim();
            if (['fid', 'objectid', 'ogc_fid', 'id', 'area_km2', 'pop_2025'].includes(kLower)) continue;
            if (v && String(v).trim() !== '') {
                return {
                    chave: k,
                    rotulo: this.formatarLabel(k),
                    valor: String(v).trim()
                };
            }
        }

        return {
            chave: '',
            rotulo: 'Camada',
            valor: layerName || 'Feição Selecionada'
        };
    }

    gerarPopupHTML(feature, config, isPonto) {
        const p = feature.properties || {};
        const attrPrincipal = this.identificarAtributoPrincipal(p, config);

        let linhasHTML = '';
        const chavesExibidas = new Set([attrPrincipal.chave]);

        const prioridades = [
            { chave: 'endereco', label: 'Endereço', val: p.endereco },
            { chave: 'nome_risp', label: 'RISP', val: p.nome_risp || p.lim_risp || p.risp },
            { chave: 'nome_ais', label: 'AIS', val: p.nome_ais || p.lim_ais || p.ais || p.AIS_2026 },
            { chave: 'CIOPS_Células', label: 'Célula CIOPS', val: p.CIOPS_Células || p['CIOPS_Células'] },
            { chave: 'CIOPS_NÚCLEOS', label: 'Núcleo CIOPS', val: p.CIOPS_NÚCLEOS || p['CIOPS_NÚCLEOS'] },
            { chave: 'nome_crpm', label: 'Comando Regional', val: p.lim_crpm || p.lim_crcbm || p.lim_dep_regional || p.nome_crpm || p.nome_crcbm },
            { chave: 'nome_bpm', label: 'Batalhão / Seccional', val: p.nome_bpm || p.nome_bbm || p.lim_del_seccional || p.nome_del_seccional_pcce || p.nome_seccional },
            { chave: 'nome_cia_bpm', label: 'Companhia', val: p.nome_cia_bpm || p['nome _cia_bbm'] || p.nome_cia_bbm },
            { chave: 'area_km2', label: 'Área Territorial', val: p.area_km2 ? `${Number(p.area_km2).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} km²` : null },
            { chave: 'pop_2025', label: 'População Estimada', val: p.pop_2025 ? `${Number(p.pop_2025).toLocaleString('pt-BR')} hab.` : null }
        ];

        prioridades.forEach(item => {
            if (item.val && item.chave !== attrPrincipal.chave) {
                chavesExibidas.add(item.chave);
                linhasHTML += `
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; padding: 3px 0; border-bottom: 1px solid rgba(19, 78, 59, 0.4); font-size: 11px;">
                        <span style="color: #6ee7b7; font-weight: 600; flex-shrink: 0;">${item.label}:</span>
                        <span style="color: #ffffff; text-align: right; font-weight: 500; word-break: break-word;">${item.val}</span>
                    </div>`;
            }
        });

        // Demais atributos da feição (sem FID e sem duplicar o principal)
        for (let k in p) {
            const kLower = k.toLowerCase().trim();
            if (['fid', 'objectid', 'ogc_fid', 'id', 'geom', 'geometry', 'shape_length', 'shape_area'].includes(kLower)) continue;
            if (IDEConfig.camposIgnorados && IDEConfig.camposIgnorados.includes(kLower)) continue;
            if (k === attrPrincipal.chave || chavesExibidas.has(k)) continue;

            const val = p[k];
            if (val !== null && val !== undefined && String(val).trim() !== '') {
                chavesExibidas.add(k);
                linhasHTML += `
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; padding: 3px 0; border-bottom: 1px solid rgba(19, 78, 59, 0.4); font-size: 11px;">
                        <span style="color: #6ee7b7; font-weight: 600; flex-shrink: 0;">${this.formatarLabel(k)}:</span>
                        <span style="color: #ffffff; text-align: right; font-weight: 500; word-break: break-word;">${val}</span>
                    </div>`;
            }
        }

        return `
            <div class="ide-popover font-sans text-left" style="min-width: 250px; max-width: 340px; padding: 2px;">
                <!-- Cabeçalho Institucional da Camada (Nome Completo sem reticências e sem FID) -->
                <div style="display: flex; align-items: flex-start; gap: 8px; padding-bottom: 6px; margin-bottom: 6px; border-bottom: 1.5px solid rgba(52, 211, 153, 0.4);">
                    <div style="width: 8px; height: 8px; border-radius: 50%; background-color: ${config.cor}; margin-top: 3px; flex-shrink: 0;"></div>
                    <span style="font-size: 10.5px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: #a7f3d0; word-break: break-word; line-height: 1.3;">${config.nome}</span>
                </div>

                <!-- Posição de Destaque: Atributo Principal Identificado pelo Nome da Camada -->
                <div style="background: rgba(16, 75, 56, 0.75); border: 1px solid rgba(52, 211, 153, 0.4); border-radius: 8px; padding: 8px 10px; margin-bottom: 8px; box-shadow: inset 0 1px 2px rgba(255,255,255,0.06);">
                    <div style="font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.6px; color: #34d399; margin-bottom: 2px;">
                        ${attrPrincipal.rotulo}
                    </div>
                    <h4 style="font-size: 14px; font-weight: 800; color: #ffffff; line-height: 1.25; margin: 0; word-break: break-word;">
                        ${attrPrincipal.valor}
                    </h4>
                </div>

                <!-- Lista de Atributos Secundários Complementares -->
                <div style="display: flex; flex-direction: column; gap: 1px; max-height: 200px; overflow-y: auto; padding-right: 4px;">
                    ${linhasHTML}
                </div>
            </div>
        `;
    }
}
