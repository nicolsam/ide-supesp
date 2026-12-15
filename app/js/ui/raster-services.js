import { IDEConfig } from '../config/app-config.js';

/** UIController: raster-services. */
export class UIControllerRasterServices {
    abrirModalGeoServicoRaster() {
        const antigo = document.getElementById('modal-geoservico-raster');
        if (antigo) antigo.remove();

        const chavePadrao = (typeof IDEConfig !== 'undefined' && IDEConfig.raster && IDEConfig.raster.getGeoServicoKey)
            ? IDEConfig.raster.getGeoServicoKey()
            : '';

        this._abaGeoServicoAtiva = 'wmts';

        const html = `
            <div id="modal-geoservico-raster" class="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 no-print animate-fade-in">
                <div class="glass-panel w-full max-w-2xl rounded-2xl border border-brand-orange shadow-2xl overflow-hidden flex flex-col max-h-[94vh] bg-[#0a3528]/95">

                    <!-- Header do Modal -->
                    <div class="flex justify-between items-center p-4 border-b border-brand-border bg-gradient-to-r from-brand-green to-[#08281e]">
                        <div class="flex items-center gap-2.5">
                            <div class="p-2 rounded-xl bg-brand-orange/20 text-brand-orange border border-brand-orange/30">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"/>
                                </svg>
                            </div>
                            <div>
                                <h3 class="text-base font-black text-white uppercase tracking-wider leading-tight">Conectar Geo Serviço Raster</h3>
                                <p class="text-[11px] text-emerald-300">Integração de serviços WMTS, XYZ Tiles e WMS com autenticação de chaves e credenciais</p>
                            </div>
                        </div>
                        <button onclick="document.getElementById('modal-geoservico-raster').remove()" class="text-emerald-400 hover:text-white p-1.5 rounded-lg hover:bg-emerald-900/50 transition cursor-pointer">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                        </button>
                    </div>

                    <!-- Navegação por Abas -->
                    <div class="flex border-b border-brand-border bg-[#08281e]/80 text-xs px-4">
                        <button id="tab-btn-geoserv-wmts" onclick="app.uiController.trocarAbaModalGeoServico('wmts')" class="py-3 px-3.5 border-b-2 border-brand-orange text-brand-orange font-bold flex items-center gap-1.5 transition cursor-pointer">
                            <span>1. WMTS / XYZ Tiles</span>
                        </button>
                        <button id="tab-btn-geoserv-wms" onclick="app.uiController.trocarAbaModalGeoServico('wms')" class="py-3 px-3.5 border-b-2 border-transparent text-emerald-300 hover:text-white font-medium flex items-center gap-1.5 transition cursor-pointer">
                            <span>2. WMS (Web Map Service)</span>
                        </button>
                        <button id="tab-btn-geoserv-presets" onclick="app.uiController.trocarAbaModalGeoServico('presets')" class="py-3 px-3.5 border-b-2 border-transparent text-emerald-300 hover:text-white font-medium flex items-center gap-1.5 transition cursor-pointer">
                            <span>3. Exemplos & Testes Rápidos</span>
                        </button>
                    </div>

                    <!-- Conteúdo das Abas (Scrollável) -->
                    <div class="p-5 overflow-y-auto space-y-4 flex-1">

                        <!-- PAINEL DE FORMULÁRIO PRINCIPAL (WMTS ou WMS) -->
                        <div id="painel-geoservico-form" class="space-y-4">
                            <!-- Aviso Informativo -->
                            <div id="box-info-geoservico" class="bg-emerald-950/40 p-3.5 rounded-xl border border-emerald-800/60 text-xs text-emerald-200 leading-relaxed">
                                <div class="flex items-center gap-2 text-brand-orange font-bold text-xs uppercase mb-1">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                                    <span id="box-info-titulo">Padrão WMTS / XYZ Tiles</span>
                                </div>
                                <p id="box-info-desc">
                                    Conecte mosaicos orbitais, drones ou bases cartográficas via requisições em grade de blocos (Tiles). Substitua o padrão de coordenadas por <b>{z}</b>, <b>{x}</b>, <b>{y}</b> na URL.
                                </p>
                            </div>

                            <!-- Nome de Exibição -->
                            <div>
                                <label class="block text-[11px] font-bold uppercase text-emerald-300 mb-1">Nome de Exibição da Camada:</label>
                                <input type="text" id="input-geo-nome" placeholder="Ex: Mosaico GeoServiço Integrado" value="Geo Serviço Raster" class="w-full bg-[#08281e] border border-brand-border rounded-lg p-2.5 text-xs text-white focus:border-brand-orange outline-none font-medium">
                            </div>

                            <!-- URL do Geo Serviço -->
                            <div>
                                <label class="block text-[11px] font-bold uppercase text-emerald-300 mb-1">
                                    <span>URL do Geo Serviço:</span>
                                    <span class="text-brand-orange ml-1">*</span>
                                </label>
                                <input type="text" id="input-geo-url" placeholder="https://tiles.planet.com/basemaps/v1/planet-tiles/planet_medres_normalized_analytic_2026-08_mosaic/gmap/{z}/{x}/{y}.png" value="https://tiles.planet.com/basemaps/v1/planet-tiles/planet_medres_normalized_analytic_2026-08_mosaic/gmap/{z}/{x}/{y}.png" class="w-full bg-[#08281e] border border-brand-border rounded-lg p-2.5 text-xs text-white font-mono focus:border-brand-orange outline-none">
                                <span id="help-geo-url" class="text-[9.5px] text-emerald-400/80 block mt-1">
                                    Dica: Utilize <b>{z}</b>, <b>{x}</b> e <b>{y}</b> na URL para o endereçamento dinâmico dos blocos cartográficos.
                                </span>
                            </div>

                            <!-- Campos exclusivos para WMS (ocultos por padrão) -->
                            <div id="container-campos-wms" class="hidden space-y-3 bg-[#08281e] p-3 rounded-xl border border-cyan-800/60">
                                <div class="text-xs font-bold text-cyan-300 uppercase flex items-center gap-1.5">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/></svg>
                                    <span>Configurações OGC - Web Map Service</span>
                                </div>
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    <div>
                                        <label class="block text-[10.5px] font-bold uppercase text-emerald-300 mb-1">Camada WMS (Layers / TypeName):</label>
                                        <input type="text" id="input-geo-wms-layer" placeholder="workspace:camada_raster" class="w-full bg-brand-dark border border-brand-border rounded-lg p-2 text-xs text-white font-mono focus:border-brand-orange outline-none">
                                    </div>
                                    <div>
                                        <label class="block text-[10.5px] font-bold uppercase text-emerald-300 mb-1">Formato de Imagem:</label>
                                        <select id="select-geo-wms-format" class="w-full bg-brand-dark border border-brand-border rounded-lg p-2 text-xs text-white focus:border-brand-orange outline-none font-semibold">
                                            <option value="image/png" selected>image/png (Transparência total)</option>
                                            <option value="image/jpeg">image/jpeg (Mais leve)</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <!-- Bloco de Autenticação e Chave de API -->
                            <div class="bg-[#08281e] p-3.5 rounded-xl border border-brand-border space-y-3">
                                <div class="flex items-center justify-between">
                                    <div class="flex items-center gap-2">
                                        <svg class="w-4 h-4 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/></svg>
                                        <span class="text-xs font-bold uppercase text-white">Chave de Acesso / Token de API</span>
                                    </div>
                                    <span class="text-[10px] bg-brand-orange/20 text-brand-orange px-2 py-0.5 rounded font-mono font-bold">API KEY</span>
                                </div>

                                <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div class="md:col-span-2">
                                        <label class="block text-[10.5px] font-bold uppercase text-emerald-300 mb-1">Chave de API / Token:</label>
                                        <input type="text" id="input-geo-apikey" value="${chavePadrao}" placeholder="Ex: " class="w-full bg-brand-dark border border-brand-border rounded-lg p-2 text-xs text-white font-mono focus:border-brand-orange outline-none">
                                    </div>
                                    <div>
                                        <label class="block text-[10.5px] font-bold uppercase text-emerald-300 mb-1">Método de Envio:</label>
                                        <select id="select-geo-modo-auth" class="w-full bg-brand-dark border border-brand-border rounded-lg p-2 text-xs text-white focus:border-brand-orange outline-none font-medium">
                                            <option value="query" selected>URL (?api_key=...)</option>
                                            <option value="bearer">Header (Bearer Token)</option>
                                            <option value="basic">Header (Basic Auth)</option>
                                        </select>
                                    </div>
                                </div>

                                <!-- Opção de Usuário e Senha -->
                                <div class="pt-2 border-t border-brand-border/40">
                                    <div class="flex items-center gap-2">
                                        <input type="checkbox" id="check-geo-requer-auth" onchange="document.getElementById('container-geo-auth-creds').classList.toggle('hidden', !this.checked)" class="w-4 h-4 accent-brand-orange cursor-pointer rounded">
                                        <label for="check-geo-requer-auth" class="text-xs font-bold text-emerald-300 cursor-pointer select-none">
                                            Exigir Usuário e Senha (HTTP Basic Auth)
                                        </label>
                                    </div>

                                    <div id="container-geo-auth-creds" class="hidden grid grid-cols-1 md:grid-cols-2 gap-3 mt-3 bg-brand-dark/80 p-3 rounded-lg border border-brand-border">
                                        <div>
                                            <label class="block text-[10px] font-bold uppercase text-emerald-300 mb-1">Usuário / Login:</label>
                                            <input type="text" id="input-geo-user" placeholder="Nome de usuário" class="w-full bg-[#08281e] border border-brand-border rounded p-2 text-xs text-white outline-none focus:border-brand-orange">
                                        </div>
                                        <div>
                                            <label class="block text-[10px] font-bold uppercase text-emerald-300 mb-1">Senha:</label>
                                            <div class="relative">
                                                <input type="password" id="input-geo-pass" placeholder="Senha do serviço" class="w-full bg-[#08281e] border border-brand-border rounded p-2 text-xs text-white font-mono outline-none focus:border-brand-orange">
                                                <button type="button" onclick="const p = document.getElementById('input-geo-pass'); p.type = p.type === 'password' ? 'text' : 'password';" class="absolute right-2 top-2 text-emerald-400 hover:text-white cursor-pointer" title="Mostrar/Ocultar Senha">
                                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- Feedback de Teste de Conexão -->
                            <div id="status-geoservico-teste" class="hidden"></div>
                        </div>

                        <!-- PAINEL 3: EXEMPLOS E TESTES RÁPIDOS -->
                        <div id="painel-geoservico-presets" class="hidden space-y-3">
                            <div class="bg-[#08281e] p-3.5 rounded-xl border border-brand-border flex items-center justify-between">
                                <div>
                                    <h4 class="text-xs font-bold text-white flex items-center gap-1.5">
                                        <span class="px-1.5 py-0.5 rounded bg-brand-orange/20 text-brand-orange font-mono text-[10px] border border-brand-orange/30">WMTS</span>
                                        <span>Mosaico Planet (Chave 6ac141c1...)</span>
                                    </h4>
                                    <p class="text-[10px] text-emerald-300/80 mt-1">Conecta ao endpoint analítico de alta resolução com a chave de teste configurada.</p>
                                </div>
                                <button type="button" onclick="app.uiController.aplicarPresetGeoServico('planet')" class="px-3 py-1.5 rounded-lg bg-brand-orange/20 hover:bg-brand-orange text-brand-orange hover:text-white border border-brand-orange/40 text-xs font-bold transition cursor-pointer shrink-0">
                                    Usar Exemplo
                                </button>
                            </div>

                            <div class="bg-[#08281e] p-3.5 rounded-xl border border-brand-border flex items-center justify-between">
                                <div>
                                    <h4 class="text-xs font-bold text-white flex items-center gap-1.5">
                                        <span class="px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 font-mono text-[10px] border border-blue-700">XYZ</span>
                                        <span>OpenStreetMap Standard (Público)</span>
                                    </h4>
                                    <p class="text-[10px] text-emerald-300/80 mt-1">Mapeamento cartográfico colaborativo aberto global.</p>
                                </div>
                                <button type="button" onclick="app.uiController.aplicarPresetGeoServico('osm')" class="px-3 py-1.5 rounded-lg bg-blue-950 hover:bg-blue-800 text-blue-300 hover:text-white border border-blue-600 text-xs font-bold transition cursor-pointer shrink-0">
                                    Usar Exemplo
                                </button>
                            </div>

                            <div class="bg-[#08281e] p-3.5 rounded-xl border border-brand-border flex items-center justify-between">
                                <div>
                                    <h4 class="text-xs font-bold text-white flex items-center gap-1.5">
                                        <span class="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 font-mono text-[10px] border border-emerald-700">XYZ</span>
                                        <span>ESRI World Imagery (Satélite)</span>
                                    </h4>
                                    <p class="text-[10px] text-emerald-300/80 mt-1">Imagens de satélite mundiais de alta resolução da ESRI ArcGIS Online.</p>
                                </div>
                                <button type="button" onclick="app.uiController.aplicarPresetGeoServico('esri')" class="px-3 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-800 text-emerald-300 hover:text-white border border-emerald-600 text-xs font-bold transition cursor-pointer shrink-0">
                                    Usar Exemplo
                                </button>
                            </div>

                            <div class="bg-[#08281e] p-3.5 rounded-xl border border-brand-border flex items-center justify-between">
                                <div>
                                    <h4 class="text-xs font-bold text-white flex items-center gap-1.5">
                                        <span class="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 font-mono text-[10px] border border-cyan-700">WMS</span>
                                        <span>Serviço WMS com Autenticação</span>
                                    </h4>
                                    <p class="text-[10px] text-emerald-300/80 mt-1">Template pronto para GeoServer corporativo exigindo credenciais Basic Auth.</p>
                                </div>
                                <button type="button" onclick="app.uiController.aplicarPresetGeoServico('wms_auth')" class="px-3 py-1.5 rounded-lg bg-cyan-950 hover:bg-cyan-800 text-cyan-300 hover:text-white border border-cyan-600 text-xs font-bold transition cursor-pointer shrink-0">
                                    Usar Exemplo
                                </button>
                            </div>
                        </div>

                    </div>

                    <!-- Footer do Modal com Ações -->
                    <div class="flex flex-wrap justify-between items-center p-3.5 border-t border-brand-border bg-[#08281e] gap-2">
                        <button type="button" id="btn-testar-geoservico" onclick="app.uiController.testarGeoServicoRasterUI()" class="px-3.5 py-2 rounded-xl text-xs font-bold text-emerald-300 hover:text-white bg-emerald-950 border border-emerald-700/60 hover:border-brand-orange transition cursor-pointer flex items-center gap-1.5">
                            <svg class="w-3.5 h-3.5 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                            <span>Testar Conexão</span>
                        </button>

                        <div class="flex items-center gap-2">
                            <button type="button" onclick="document.getElementById('modal-geoservico-raster').remove()" class="px-3.5 py-2 rounded-xl text-xs font-bold text-gray-300 hover:text-white bg-gray-800 hover:bg-gray-700 transition cursor-pointer">
                                Cancelar
                            </button>
                            <button type="button" id="btn-conectar-geoservico" onclick="app.uiController.processarConexaoGeoServicoRaster()" class="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-brand-orange to-orange-600 hover:from-orange-600 hover:to-orange-700 shadow-lg transition flex items-center gap-1.5 cursor-pointer">
                                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                                <span>Conectar e Adicionar ao Mapa</span>
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', html);
    }

    trocarAbaModalGeoServico(abaId) {
        this._abaGeoServicoAtiva = abaId;
        const btnWmts = document.getElementById('tab-btn-geoserv-wmts');
        const btnWms = document.getElementById('tab-btn-geoserv-wms');
        const btnPresets = document.getElementById('tab-btn-geoserv-presets');
        const formPainel = document.getElementById('painel-geoservico-form');
        const presetsPainel = document.getElementById('painel-geoservico-presets');
        const wmsContainer = document.getElementById('container-campos-wms');
        const infoTitulo = document.getElementById('box-info-titulo');
        const infoDesc = document.getElementById('box-info-desc');
        const helpUrl = document.getElementById('help-geo-url');
        const inputUrl = document.getElementById('input-geo-url');

        [btnWmts, btnWms, btnPresets].forEach(b => {
            if (b) {
                b.classList.remove('border-brand-orange', 'text-brand-orange', 'font-bold');
                b.classList.add('border-transparent', 'text-emerald-300');
            }
        });

        if (abaId === 'presets') {
            if (btnPresets) {
                btnPresets.classList.remove('border-transparent', 'text-emerald-300');
                btnPresets.classList.add('border-brand-orange', 'text-brand-orange', 'font-bold');
            }
            if (formPainel) formPainel.classList.add('hidden');
            if (presetsPainel) presetsPainel.classList.remove('hidden');
            return;
        }

        if (formPainel) formPainel.classList.remove('hidden');
        if (presetsPainel) presetsPainel.classList.add('hidden');

        if (abaId === 'wms') {
            if (btnWms) {
                btnWms.classList.remove('border-transparent', 'text-emerald-300');
                btnWms.classList.add('border-brand-orange', 'text-brand-orange', 'font-bold');
            }
            if (wmsContainer) wmsContainer.classList.remove('hidden');
            if (infoTitulo) infoTitulo.textContent = 'Padrão WMS (Web Map Service)';
            if (infoDesc) infoDesc.textContent = 'Serviço OGC que renderiza camadas raster diretamente no servidor SIG sob demanda. Informe o endpoint base do serviço e os nomes das camadas.';
            if (helpUrl) helpUrl.innerHTML = 'Exemplo: <code>https://geoserver.exemplo.gov.br/geoserver/wms</code>';
            if (inputUrl && inputUrl.value.includes('{z}')) {
                inputUrl.value = 'https://geoserver.exemplo.gov.br/geoserver/wms';
            }
        } else {
            // WMTS
            if (btnWmts) {
                btnWmts.classList.remove('border-transparent', 'text-emerald-300');
                btnWmts.classList.add('border-brand-orange', 'text-brand-orange', 'font-bold');
            }
            if (wmsContainer) wmsContainer.classList.add('hidden');
            if (infoTitulo) infoTitulo.textContent = 'Padrão WMTS / XYZ Tiles';
            if (infoDesc) infoDesc.textContent = 'Conecte mosaicos orbitais, drones ou bases cartográficas via requisições em grade de blocos (Tiles). Substitua o padrão de coordenadas por {z}, {x}, {y} na URL.';
            if (helpUrl) helpUrl.innerHTML = 'Dica: Utilize <b>{z}</b>, <b>{x}</b> e <b>{y}</b> na URL para o endereçamento dinâmico dos blocos cartográficos.';
        }
    }

    aplicarPresetGeoServico(preset) {
        const inputNome = document.getElementById('input-geo-nome');
        const inputUrl = document.getElementById('input-geo-url');
        const inputApiKey = document.getElementById('input-geo-apikey');
        const selectModo = document.getElementById('select-geo-modo-auth');
        const checkAuth = document.getElementById('check-geo-requer-auth');
        const inputUser = document.getElementById('input-geo-user');
        const inputPass = document.getElementById('input-geo-pass');
        const inputWmsLayer = document.getElementById('input-geo-wms-layer');

        if (preset === 'planet') {
            if (inputNome) inputNome.value = 'Mosaico Planet (Chave 6ac141c1...)';
            if (inputUrl) inputUrl.value = 'https://tiles.planet.com/basemaps/v1/planet-tiles/planet_medres_normalized_analytic_2026-08_mosaic/gmap/{z}/{x}/{y}.png';
            if (inputApiKey) inputApiKey.value = '';
            if (selectModo) selectModo.value = 'query';
            if (checkAuth) checkAuth.checked = false;
            document.getElementById('container-geo-auth-creds')?.classList.add('hidden');
            this.trocarAbaModalGeoServico('wmts');
        } else if (preset === 'osm') {
            if (inputNome) inputNome.value = 'OpenStreetMap Standard';
            if (inputUrl) inputUrl.value = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
            if (inputApiKey) inputApiKey.value = '';
            if (checkAuth) checkAuth.checked = false;
            document.getElementById('container-geo-auth-creds')?.classList.add('hidden');
            this.trocarAbaModalGeoServico('wmts');
        } else if (preset === 'esri') {
            if (inputNome) inputNome.value = 'ESRI World Imagery (Satélite)';
            if (inputUrl) inputUrl.value = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
            if (inputApiKey) inputApiKey.value = '';
            if (checkAuth) checkAuth.checked = false;
            document.getElementById('container-geo-auth-creds')?.classList.add('hidden');
            this.trocarAbaModalGeoServico('wmts');
        } else if (preset === 'wms_auth') {
            if (inputNome) inputNome.value = 'GeoServiço WMS Corporativo';
            if (inputUrl) inputUrl.value = 'https://geoserver.exemplo.gov.br/geoserver/wms';
            if (inputWmsLayer) inputWmsLayer.value = 'supesp:mosaico_ortofoto_2026';
            if (checkAuth) {
                checkAuth.checked = true;
                document.getElementById('container-geo-auth-creds')?.classList.remove('hidden');
            }
            this.trocarAbaModalGeoServico('wms');
        }
    }

    async testarGeoServicoRasterUI() {
        const url = (document.getElementById('input-geo-url')?.value || '').trim();
        const apiKey = (document.getElementById('input-geo-apikey')?.value || '').trim();
        const modoAuth = document.getElementById('select-geo-modo-auth')?.value || 'query';
        const requerAuth = document.getElementById('check-geo-requer-auth')?.checked;
        const usuario = requerAuth ? (document.getElementById('input-geo-user')?.value || '').trim() : '';
        const senha = requerAuth ? (document.getElementById('input-geo-pass')?.value || '').trim() : '';
        const statusBox = document.getElementById('status-geoservico-teste');
        const btnTestar = document.getElementById('btn-testar-geoservico');

        if (!url) {
            return alert("Informe a URL antes de testar a conexão.");
        }

        if (btnTestar) {
            btnTestar.disabled = true;
            btnTestar.innerHTML = `<svg class="w-3.5 h-3.5 animate-spin inline mr-1" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Testando...`;
        }

        let finalUrl = url;
        if (apiKey && modoAuth === 'query') {
            const sep = finalUrl.includes('?') ? '&' : '?';
            if (!finalUrl.includes('api_key=')) {
                finalUrl = `${finalUrl}${sep}api_key=${encodeURIComponent(apiKey)}`;
            }
        }

        const headers = {};
        if (usuario && senha) {
            headers['Authorization'] = 'Basic ' + btoa(usuario + ':' + senha);
        } else if (apiKey && modoAuth === 'bearer') {
            headers['Authorization'] = 'Bearer ' + apiKey;
        } else if (apiKey && modoAuth === 'basic') {
            headers['Authorization'] = 'Basic ' + btoa(apiKey + ':');
        }

        const res = await this.layerManager.testarConexaoGeoServico(finalUrl, headers);

        if (statusBox) {
            statusBox.classList.remove('hidden');
            if (res.ok) {
                statusBox.className = 'text-xs p-2.5 rounded-xl border border-emerald-500/50 bg-emerald-950/80 text-emerald-200 animate-fade-in';
                statusBox.innerHTML = `<b>✓ Conexão bem-sucedida!</b> O servidor respondeu com status <code>HTTP ${res.status} OK</code>. O serviço está apto para exibição.`;
            } else if (res.needsAuth) {
                statusBox.className = 'text-xs p-2.5 rounded-xl border border-amber-500/50 bg-amber-950/80 text-amber-200 animate-fade-in';
                statusBox.innerHTML = `<b>⚠️ Autenticação Requerida (HTTP ${res.status}):</b> O serviço exige credenciais de acesso. Ative a opção "Exigir Usuário e Senha" ou verifique a Chave de API.`;
            } else {
                statusBox.className = 'text-xs p-2.5 rounded-xl border border-red-500/50 bg-red-950/80 text-red-200 animate-fade-in';
                statusBox.innerHTML = `<b>❌ Resposta do servidor (HTTP ${res.status || 'Erro'}):</b> ${res.statusText || res.error || 'Verifique a URL e CORS.'}`;
            }
        }

        if (btnTestar) {
            btnTestar.disabled = false;
            btnTestar.innerHTML = `<svg class="w-3.5 h-3.5 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg><span>Testar Conexão</span>`;
        }
    }

    processarConexaoGeoServicoRaster() {
        const nome = (document.getElementById('input-geo-nome')?.value || '').trim() || 'Geo Serviço Raster';
        const url = (document.getElementById('input-geo-url')?.value || '').trim();
        const tipo = this._abaGeoServicoAtiva === 'wms' ? 'wms' : 'xyz';
        const apiKey = (document.getElementById('input-geo-apikey')?.value || '').trim();
        const modoAuth = document.getElementById('select-geo-modo-auth')?.value || 'query';
        const requerAuth = document.getElementById('check-geo-requer-auth')?.checked;
        const usuario = requerAuth ? (document.getElementById('input-geo-user')?.value || '').trim() : '';
        const senha = requerAuth ? (document.getElementById('input-geo-pass')?.value || '').trim() : '';
        const wmsLayer = (document.getElementById('input-geo-wms-layer')?.value || '').trim();
        const wmsFormat = document.getElementById('select-geo-wms-format')?.value || 'image/png';

        if (!url) {
            return alert("Por favor, informe a URL do Geo Serviço.");
        }
        if (tipo === 'wms' && !wmsLayer) {
            return alert("Para conexões WMS, informe o nome da camada (TypeName / Layers).");
        }

        if (apiKey && typeof IDEConfig !== 'undefined' && IDEConfig.raster && IDEConfig.raster.setGeoServicoKey) {
            IDEConfig.raster.setGeoServicoKey(apiKey);
        }

        try {
            const item = this.layerManager.adicionarGeoServicoRaster({
                nome: nome,
                tipo: tipo,
                url: url,
                apiKey: apiKey,
                modoAuth: modoAuth,
                usuario: usuario,
                senha: senha,
                wmsLayer: wmsLayer,
                wmsFormat: wmsFormat
            });

            this.atualizarListaRasterExternosUI();

            const modal = document.getElementById('modal-geoservico-raster');
            if (modal) modal.remove();

            alert(`Geo Serviço "${nome}" conectado com sucesso!`);
        } catch (e) {
            console.error("Erro ao conectar Geo Serviço:", e);
            alert("Erro ao conectar Geo Serviço: " + (e.message || e));
        }
    }

    abrirJanelaAutenticacao(id) {
        const antigo = document.getElementById('modal-autenticacao-geoservico');
        if (antigo) antigo.remove();

        const item = this.layerManager.camadasRasterExternas[id];
        const nomeCamada = item ? item.nome : 'Geo Serviço';
        const usuarioAtual = (item && item.params && item.params.usuario) ? item.params.usuario : '';

        const html = `
            <div id="modal-autenticacao-geoservico" class="fixed inset-0 z-[1100] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 no-print animate-fade-in">
                <div class="glass-panel w-full max-w-md rounded-2xl border border-brand-orange shadow-2xl overflow-hidden flex flex-col bg-[#0a3528]/95">
                    <div class="flex justify-between items-center p-4 border-b border-brand-border bg-gradient-to-r from-brand-green to-[#08281e]">
                        <div class="flex items-center gap-2.5">
                            <div class="p-2 rounded-xl bg-brand-orange/20 text-brand-orange border border-brand-orange/30">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                                </svg>
                            </div>
                            <div>
                                <h3 class="text-sm font-black text-white uppercase tracking-wider leading-tight">Autenticação do Geo Serviço</h3>
                                <p class="text-[11px] text-emerald-300 leading-snug break-words">${nomeCamada}</p>
                            </div>
                        </div>
                        <button onclick="document.getElementById('modal-autenticacao-geoservico').remove()" class="text-emerald-400 hover:text-white p-1.5 rounded-lg hover:bg-emerald-900/50 transition cursor-pointer">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                        </button>
                    </div>
                    <div class="p-4 space-y-3.5">
                        <div class="bg-amber-950/40 p-3 rounded-xl border border-amber-800/60 text-xs text-amber-200 leading-relaxed">
                            <p>O Geo Serviço requer credenciais válidas (HTTP Basic Auth) para liberação e renderização dos blocos raster (tiles).</p>
                        </div>
                        <div>
                            <label class="block text-[11px] font-bold uppercase text-emerald-300 mb-1">Usuário / Login:</label>
                            <input type="text" id="auth-input-usuario" value="${usuarioAtual}" placeholder="Nome de usuário institucional" class="w-full bg-[#08281e] border border-brand-border rounded-lg p-2.5 text-xs text-white focus:border-brand-orange outline-none font-medium">
                        </div>
                        <div>
                            <label class="block text-[11px] font-bold uppercase text-emerald-300 mb-1">Senha de Acesso:</label>
                            <div class="relative">
                                <input type="password" id="auth-input-senha" placeholder="Senha do serviço" class="w-full bg-[#08281e] border border-brand-border rounded-lg p-2.5 text-xs text-white focus:border-brand-orange outline-none font-mono">
                                <button type="button" onclick="const p = document.getElementById('auth-input-senha'); p.type = p.type === 'password' ? 'text' : 'password';" class="absolute right-2.5 top-2.5 text-emerald-400 hover:text-white cursor-pointer" title="Mostrar/Ocultar Senha">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                                </button>
                            </div>
                        </div>
                    </div>
                    <div class="flex justify-end items-center p-3.5 border-t border-brand-border bg-[#08281e] gap-2">
                        <button type="button" onclick="document.getElementById('modal-autenticacao-geoservico').remove()" class="px-3.5 py-2 rounded-xl text-xs font-bold text-gray-300 hover:text-white bg-gray-800 hover:bg-gray-700 transition cursor-pointer">
                            Cancelar
                        </button>
                        <button type="button" onclick="app.uiController.confirmarAutenticacaoGeoServico('${id}')" class="px-4 py-2 rounded-xl text-xs font-bold text-white bg-brand-orange hover:bg-orange-600 transition cursor-pointer shadow">
                            Salvar e Autenticar
                        </button>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', html);
    }

    confirmarAutenticacaoGeoServico(id) {
        const user = (document.getElementById('auth-input-usuario')?.value || '').trim();
        const pass = (document.getElementById('auth-input-senha')?.value || '').trim();
        if (!user && !pass) {
            return alert("Por favor, preencha o usuário e a senha.");
        }
        const item = this.layerManager.camadasRasterExternas[id];
        if (item && item.layer) {
            if (!item.layer.options.headers) item.layer.options.headers = {};
            item.layer.options.headers['Authorization'] = 'Basic ' + btoa(user + ':' + pass);
            item.layer._authPrompted = false;
            if (item.params) {
                item.params.usuario = user;
                item.params.senha = pass;
            }
            if (typeof item.layer.redraw === 'function') {
                item.layer.redraw();
            }
        }
        const modal = document.getElementById('modal-autenticacao-geoservico');
        if (modal) modal.remove();
        alert("Credenciais aplicadas com sucesso! As imagens da camada estão sendo atualizadas.");
    }
}
