import { IDEConfig } from '../config/app-config.js';
import { LocalLayerSource } from '../data/local-layer-source.js';

/** UIController: layer-panel. */
export class UIControllerLayerPanel {
    renderizarMenuCamadas() {
        const containerPontos = document.getElementById('grupo-pontos');
        const containerPoligonos = document.getElementById('grupo-poligonos');

        containerPontos.innerHTML = '';
        containerPoligonos.innerHTML = '';

        IDEConfig.camadas.pontos.forEach(c => {
            containerPontos.innerHTML += this.criarHTMLCheckbox(c);
        });

        IDEConfig.camadas.poligonos.forEach(c => {
            containerPoligonos.innerHTML += this.criarHTMLCheckbox(c);
        });
    }

    criarHTMLCheckbox(config, isExterna = false) {
        let badge = '';
        if (config.isWMS) {
            badge = '<span class="text-[8px] bg-emerald-800/90 text-emerald-200 px-1 py-0.5 rounded border border-emerald-600 ml-1 font-mono font-bold">WMS</span>';
        } else if (config.isWFS) {
            badge = '<span class="text-[8px] bg-cyan-800/90 text-cyan-200 px-1 py-0.5 rounded border border-cyan-600 ml-1 font-mono font-bold">WFS</span>';
        }

        const removeBtn = isExterna ? `<button onclick="app.uiController.removerCamadaExternaUI('${config.id}')" class="text-red-400 hover:text-red-300 ml-2 text-xs font-bold" title="Remover Camada">✕</button>` : '';
        const corIcone = config.cor;

        let styleIcon = '';
        if (config.icone && IDEConfig.icones[config.icone]) {
             styleIcon = `<div class="w-4 h-4 flex-shrink-0 flex items-center justify-center drop-shadow" style="color: ${corIcone}">${IDEConfig.icones[config.icone]}</div>`;
        } else {
             styleIcon = `<div class="w-3.5 h-3.5 rounded-sm flex-shrink-0 border shadow-sm" style="background-color: ${config.cor}40; border-color: ${corIcone}"></div>`;
        }

        return `
            <label id="label-${config.id}" class="flex items-center text-xs space-x-3 p-2 hover:bg-emerald-900/40 rounded-lg transition cursor-pointer group">
                <div class="relative flex items-center">
                    <input type="checkbox" onchange="app.layerManager.alternarCamada('${config.id}', this.checked)" ${isExterna ? 'checked' : ''}
                           class="peer appearance-none w-4 h-4 border border-[#1b6b52] rounded bg-[#08281e] checked:bg-[#f97316] checked:border-[#f97316] transition-colors cursor-pointer">
                    <svg class="absolute w-3 h-3 text-white hidden peer-checked:block pointer-events-none left-[2px] top-[2px]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/>
                    </svg>
                </div>
                ${styleIcon}
                <span class="text-emerald-100 group-hover:text-white transition-colors flex-1 leading-snug break-words" title="${config.nome}">${config.nome} ${badge}</span>

                <!-- Botão de Metadados -->
                <button onclick="app.uiController.mostrarMetadados('${config.id}')" class="text-emerald-500 hover:text-brand-orange p-1 transition-colors" title="Ver Metadados">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </button>
                ${removeBtn}
            </label>
        `;
    }

    atualizarPainelAtributos(elementosSelecionados) {
        const painel = document.getElementById('painel-atributos');
        if (!painel) return;
        const btnLimpar = document.getElementById('btn-limpar-selecao');
        const containerInspecao = document.getElementById('container-inspecao-conteudo');
        const iconToggleInspecao = document.getElementById('icon-toggle-inspecao');

        painel.innerHTML = '';

        if (elementosSelecionados.size === 0) {
            this._resetarPainel(painel, btnLimpar);
            return;
        }

        // Se o painel estava recolhido, expande automaticamente ao selecionar feição
        if (containerInspecao && containerInspecao.style.maxHeight === '0px') {
            containerInspecao.style.maxHeight = '400px';
            if (iconToggleInspecao) iconToggleInspecao.style.transform = '';
        }

        let conteudoHTML = '';
        elementosSelecionados.forEach(item => {
            const attrPrincipal = this.layerManager.identificarAtributoPrincipal(item.props, item.config);

            conteudoHTML += `
                <div class="bg-[#0f4a38] rounded-xl border border-[#1b6b52] overflow-hidden mb-3 animate-fade-in shadow-md">
                    <!-- Cabeçalho da Camada (Nome Completo sem reticências e sem FID) -->
                    <div class="bg-[#135d46] px-3 py-2 border-b border-[#1b6b52] flex items-center justify-between">
                        <div class="flex items-center space-x-2 min-w-0">
                            <div class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color: ${item.config.cor}"></div>
                            <h4 class="font-bold text-white text-xs leading-snug break-words">${item.config.nome}</h4>
                        </div>
                    </div>

                    <!-- Posição de Destaque: Atributo Principal da Camada -->
                    <div class="bg-[#08281e]/90 px-3 py-2.5 border-b border-[#1b6b52]/60">
                        <span class="text-[9.5px] font-black uppercase tracking-wider text-brand-orange block mb-0.5">${attrPrincipal.rotulo}</span>
                        <span class="text-white text-sm font-extrabold leading-snug block break-words">${attrPrincipal.valor}</span>
                    </div>

                    <!-- Atributos Secundários -->
                    <div class="p-3 text-[11px] space-y-1.5">
            `;

            for (let k in item.props) {
                const kLower = k.toLowerCase().trim();
                if (['fid', 'objectid', 'ogc_fid', 'id', 'geom', 'geometry', 'shape_length', 'shape_area'].includes(kLower)) continue;
                if (IDEConfig.camposIgnorados && IDEConfig.camposIgnorados.includes(kLower)) continue;
                if (k === attrPrincipal.chave) continue; // Já destacado no topo

                const valor = item.props[k] !== null && item.props[k] !== undefined && String(item.props[k]).trim() !== ''
                    ? item.props[k]
                    : '<span class="text-emerald-500/50">Nulo</span>';

                conteudoHTML += `
                    <div class="flex justify-between border-b border-[#1b6b52]/30 pb-1 last:border-0 last:pb-0 gap-2">
                        <span class="font-semibold text-emerald-200 shrink-0" style="max-width: 45%;">${this.formatarLabel(k)}:</span>
                        <span class="text-white text-right break-words">${valor}</span>
                    </div>`;
            }
            conteudoHTML += `</div></div>`;
        });

        painel.innerHTML = conteudoHTML;
        if (btnLimpar) btnLimpar.classList.remove('hidden');
    }

    _resetarPainel(painel, btnLimpar) {
        if(!painel) painel = document.getElementById('painel-atributos');
        if(!painel) return;
        if(!btnLimpar) btnLimpar = document.getElementById('btn-limpar-selecao');

        painel.innerHTML = `
            <div class="flex flex-col items-center justify-center py-6 text-center opacity-50">
                <svg class="w-7 h-7 mb-2 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"></path></svg>
                <p class="italic text-emerald-400 text-[11px]">Clique em um elemento no mapa para inspecionar seus atributos geoespaciais.</p>
            </div>`;
        if (btnLimpar) btnLimpar.classList.add('hidden');
    }

    toggleGrupo(id, btn) {
        const el = document.getElementById(id);
        if (!el) return;
        const icon = btn ? (btn.querySelector('.toggle-icon') || btn.querySelector('svg.transition-transform') || btn.querySelector('svg')) : null;

        const isCollapsed = el.classList.contains('is-collapsed') || el.style.display === 'none' || (el.style.maxHeight && el.style.maxHeight === '0px');

        if (!isCollapsed) {
            // Salvar estilo original de padding para restaurar na expansão
            if (!el.dataset.origPaddingTop) {
                const computed = window.getComputedStyle(el);
                el.dataset.origPaddingTop = computed.paddingTop;
                el.dataset.origPaddingBottom = computed.paddingBottom;
            }
            el.style.maxHeight = el.scrollHeight + 'px';
            // Forçar reflow para animar suavemente até 0
            void el.offsetHeight;
            el.style.transition = 'max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1), padding 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease, margin 0.3s ease';
            el.style.maxHeight = '0px';
            el.style.paddingTop = '0px';
            el.style.paddingBottom = '0px';
            el.style.marginTop = '0px';
            el.style.marginBottom = '0px';
            el.style.opacity = '0';
            el.classList.add('is-collapsed');
            if (icon) icon.style.transform = 'rotate(-90deg)';

            setTimeout(() => {
                if (el.classList.contains('is-collapsed')) {
                    el.style.display = 'none';
                }
            }, 300);
        } else {
            el.style.display = '';
            el.classList.remove('is-collapsed');
            el.style.paddingTop = el.dataset.origPaddingTop || '';
            el.style.paddingBottom = el.dataset.origPaddingBottom || '';
            el.style.marginTop = '';
            el.style.marginBottom = '';
            el.style.opacity = '1';
            void el.offsetHeight;
            el.style.maxHeight = Math.max(el.scrollHeight + 150, 1500) + 'px';
            if (icon) icon.style.transform = 'rotate(0deg)';
        }
    }

    mostrarMetadados(idCamada) {
        const config = [...IDEConfig.camadas.pontos, ...IDEConfig.camadas.poligonos].find(c => c.id === idCamada) ||
                       this.layerManager.camadasInstancias[idCamada]?.ideConfig;

        const nome = config ? config.nome : 'Camada Externa';
        const arquivo = config && config.arquivo ? config.arquivo : (config && config.url ? config.url : 'Upload Local');
        const idAlvo = config ? config.id : idCamada;

        const html = `
            <div id="modal-metadados" class="fixed inset-0 z-[1000] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in p-4">
                <div class="bg-[#08281e] border border-[#1b6b52] rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
                    <div class="flex justify-between items-center p-4 border-b border-[#134e3b] bg-[#0a3528]">
                        <h2 class="text-[#f97316] font-bold text-lg flex items-center space-x-2">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                            <span>Ficha de Metadados</span>
                        </h2>
                        <button onclick="document.getElementById('modal-metadados').remove()" class="text-emerald-400 hover:text-white transition-colors">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                    </div>
                    <div class="p-6 overflow-y-auto space-y-4 text-sm text-emerald-100 flex-1">
                        <div>
                            <p class="text-xs text-emerald-400 uppercase tracking-wider font-semibold mb-1">Título da Camada</p>
                            <p class="text-white font-medium bg-[#0f4a38] p-2 rounded border border-[#1b6b52]">${nome}</p>
                        </div>
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <p class="text-xs text-emerald-400 uppercase tracking-wider font-semibold mb-1">Fonte / Custódia</p>
                                <p class="text-white font-semibold">DIESP / SUPESP</p>
                            </div>
                            <div>
                                <p class="text-xs text-emerald-400 uppercase tracking-wider font-semibold mb-1">Data de Referência</p>
                                <p class="text-white font-semibold">Atual (2026)</p>
                            </div>
                        </div>
                        <div>
                            <p class="text-xs text-emerald-400 uppercase tracking-wider font-semibold mb-1">Sistema de Referência (SRC)</p>
                            <p class="text-white flex items-center space-x-1">
                                <span class="bg-blue-900/50 text-blue-300 px-2 py-0.5 rounded text-xs border border-blue-800">EPSG:4326</span>
                                <span>WGS 84 / SIRGAS 2000</span>
                            </p>
                        </div>
                        <div>
                            <p class="text-xs text-emerald-400 uppercase tracking-wider font-semibold mb-1">Arquivo / Camada Origem</p>
                            <p class="text-emerald-300 font-mono text-xs break-all">${arquivo}</p>
                        </div>

                        <!-- Seção de Downloads Preconizados na IDE-SUPESP -->
                        <div class="pt-4 border-t border-[#134e3b]">
                            <p class="text-xs text-emerald-400 uppercase tracking-wider font-semibold mb-2 flex items-center gap-1.5">
                                <svg class="w-4 h-4 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                                <span>Baixar Camada</span>
                            </p>
                            <div class="grid grid-cols-2 gap-2 mt-2">
                                <button onclick="app.layerManager.exportarSHP('${idAlvo}')" class="flex items-center justify-center gap-2 bg-[#0f4a38] hover:bg-brand-orange text-white p-2.5 rounded-lg border border-[#1b6b52] text-xs font-bold transition-all shadow hover:shadow-brand-orange/30 cursor-pointer" title="Baixar conjunto Shapefile compactado (.shp, .shx, .dbf, .prj)">
                                    <svg class="w-4 h-4 text-emerald-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                                    <span>Shapefile (.zip / SHP)</span>
                                </button>
                                <button onclick="app.layerManager.exportarKML('${idAlvo}')" class="flex items-center justify-center gap-2 bg-[#0f4a38] hover:bg-brand-orange text-white p-2.5 rounded-lg border border-[#1b6b52] text-xs font-bold transition-all shadow hover:shadow-brand-orange/30 cursor-pointer">
                                    <svg class="w-4 h-4 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                                    <span>KML (.kml / Earth)</span>
                                </button>
                                <button onclick="app.layerManager.exportarCSV('${idAlvo}')" class="flex items-center justify-center gap-2 bg-[#0f4a38] hover:bg-brand-orange text-white p-2.5 rounded-lg border border-[#1b6b52] text-xs font-bold transition-all shadow hover:shadow-brand-orange/30 cursor-pointer">
                                    <svg class="w-4 h-4 text-yellow-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                                    <span>CSV (.csv / Tabular)</span>
                                </button>
                                <a href="${config && config.arquivo ? LocalLayerSource.url(config) : arquivo}" download class="flex items-center justify-center gap-2 bg-[#0f4a38] hover:bg-brand-orange text-white p-2.5 rounded-lg border border-[#1b6b52] text-xs font-bold transition-all shadow hover:shadow-brand-orange/30 cursor-pointer">
                                    <svg class="w-4 h-4 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                                    <span>Arquivo Original</span>
                                </a>
                            </div>
                        </div>

                        <div class="pt-4 border-t border-[#134e3b]">
                            <p class="text-xs text-emerald-400 uppercase tracking-wider font-semibold mb-2">Serviços Interoperáveis OGC</p>
                            <div class="space-y-2">
                                <div class="flex justify-between items-center bg-black/20 p-2 rounded">
                                    <span class="font-mono text-xs text-emerald-500">WMS (Visualização em tempo real)</span>
                                    <span class="text-[10px] bg-emerald-900/40 text-emerald-400 px-2 py-0.5 rounded border border-emerald-700">Integrado</span>
                                </div>
                                <div class="flex justify-between items-center bg-black/20 p-2 rounded">
                                    <span class="font-mono text-xs text-emerald-500">WFS (Vetor OGC / GetFeature)</span>
                                    <span class="text-[10px] bg-emerald-900/40 text-emerald-400 px-2 py-0.5 rounded border border-emerald-700">Integrado</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', html);
    }
}
