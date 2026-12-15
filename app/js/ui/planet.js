import { IDEConfig } from '../config/app-config.js';

/** UIController: planet. */
export class UIControllerPlanet {
    initRasterUI() {
        const selectMosaico = document.getElementById('select-mosaico-planet');

        const configRaster = (typeof IDEConfig !== 'undefined' && IDEConfig.raster) ? IDEConfig.raster : (window.IDEConfig ? window.IDEConfig.raster : null);
        if (!configRaster || !configRaster.mosaicosMensais) {
            console.warn("IDEConfig.raster não encontrado para preenchimento dos mosaicos.");
            return;
        }

        const mosaicos = configRaster.mosaicosMensais;
        const optionsHtml = mosaicos.map(m => `<option value="${m.id}">${m.label}</option>`).join('');

        if (selectMosaico) {
            selectMosaico.innerHTML = optionsHtml;
            selectMosaico.value = configRaster.mosaicoPadrao;
        }

        this.atualizarListaRasterExternosUI();
    }

    toggleRasterPlanet(ativo) {
        this.layerManager.ativarCamadaPlanet(ativo);
        const check = document.getElementById('check-raster-planet');
        if (check) check.checked = ativo;
    }

    onMosaicoPlanetChange(mosaicoId) {
        this.layerManager.setMosaicoPlanet(mosaicoId);
    }

    onOpacidadePlanetChange(val) {
        const label = document.getElementById('label-opacidade-planet');
        if (label) label.textContent = `${val}%`;
        this.layerManager.setOpacidadePlanet(val / 100);
    }

    abrirModalApiKeyPlanet() {
        const antigo = document.getElementById('modal-apikey-planet');
        if (antigo) antigo.remove();

        const chaveAtual = IDEConfig.raster.getApiKey();

        const modalHtml = `
            <div id="modal-apikey-planet" class="fixed inset-0 z-[1000] flex items-center justify-center bg-black/75 backdrop-blur-md p-4 no-print animate-fade-in">
                <div class="glass-panel w-full max-w-md rounded-2xl border border-brand-orange shadow-2xl p-5 flex flex-col gap-4">
                    <div class="flex justify-between items-center border-b border-brand-border pb-3">
                        <div class="flex items-center gap-2 text-brand-orange">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/></svg>
                            <h3 class="text-sm font-black uppercase tracking-wider text-white">Chave de Acesso WMTS Planet</h3>
                        </div>
                        <button onclick="document.getElementById('modal-apikey-planet').remove()" class="text-emerald-400 hover:text-white transition p-1 cursor-pointer">✕</button>
                    </div>

                    <div class="space-y-3 text-xs text-emerald-200">
                        <p class="leading-relaxed">
                            O Programa <b>Brasil M.A.I.S.</b> (Polícia Federal / MJSP) disponibiliza links de acesso ao serviço WMTS da Planet. Como a renovação pode ser periódica, você pode colar abaixo tanto a <b>Chave (api_key)</b> isolada quanto o <b>Link Completo do WMTS</b>.
                        </p>

                        <div>
                            <label class="block text-[10px] text-emerald-300 font-bold uppercase mb-1">Chave de Acesso ou URL WMTS:</label>
                            <textarea id="input-planet-key" rows="3" class="w-full bg-[#08281e] border border-brand-border rounded-lg p-2.5 text-xs text-white focus:border-brand-orange outline-none font-mono placeholder-emerald-600">${chaveAtual}</textarea>
                        </div>

                        <p class="text-[10px] text-emerald-400 italic">
                            * A chave é armazenada no seu navegador (localStorage) e preservada para suas próximas consultas.
                        </p>
                    </div>

                    <div class="flex justify-end gap-2 border-t border-brand-border pt-3">
                        <button onclick="document.getElementById('modal-apikey-planet').remove()" class="px-3.5 py-1.5 rounded-lg text-xs font-bold text-gray-300 hover:text-white bg-gray-800 hover:bg-gray-700 transition cursor-pointer">Cancelar</button>
                        <button onclick="app.uiController.salvarApiKeyPlanet()" class="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-brand-orange hover:bg-orange-600 transition shadow cursor-pointer">Salvar e Atualizar</button>
                    </div>
                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', modalHtml);
    }

    salvarApiKeyPlanet() {
        const input = document.getElementById('input-planet-key');
        if (!input) return;

        let valor = input.value.trim();
        if (!valor) {
            return alert("Por favor, informe uma chave válida ou o link WMTS.");
        }

        // Se o usuário colou a URL completa do WMTS, extrai o parâmetro api_key=...
        if (valor.includes('api_key=')) {
            const match = valor.match(/api_key=([a-zA-Z0-9_-]+)/);
            if (match && match[1]) {
                valor = match[1];
            }
        }

        IDEConfig.raster.setApiKey(valor);
        this.layerManager.recarregarPlanetKey();

        const modal = document.getElementById('modal-apikey-planet');
        if (modal) modal.remove();

        alert("Chave de acesso Planet atualizada com sucesso!");
    }

    /* =========================================================================
       GERENCIAMENTO DE CAMADAS RASTER EXTERNAS GEORREFERENCIADAS
       (GeoTIFF, JP2, IMG, ECW e World Files)
       ========================================================================= */
}
