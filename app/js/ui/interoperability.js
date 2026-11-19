/** UIController: interoperability. */
class UIControllerInteroperability {
    abrirModalInteroperabilidade() {
        const html = `
            <div id="modal-interop" class="fixed inset-0 z-[1000] flex items-center justify-center bg-black/70 backdrop-blur-md animate-fade-in p-4">
                <div class="bg-brand-dark/95 border border-brand-border rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
                    <div class="flex justify-between items-center p-4 border-b border-brand-border bg-gradient-to-r from-brand-green to-brand-dark">
                        <h2 class="text-white font-bold text-base flex items-center gap-2">
                            <svg class="w-5 h-5 text-brand-orange" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                            <span>Adicionar Camada Externa (Interoperabilidade OGC)</span>
                        </h2>
                        <button onclick="document.getElementById('modal-interop').remove()" class="text-emerald-400 hover:text-white transition-colors">
                            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                    </div>
                    <div class="p-5 overflow-y-auto space-y-4">

                        <!-- Upload Arquivo -->
                        <div class="bg-brand-green/40 p-4 rounded-xl border border-brand-border/60">
                            <h3 class="text-xs font-bold text-brand-orange uppercase tracking-wider mb-1 flex items-center gap-1.5">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
                                1. Upload de Arquivo Local
                            </h3>
                            <p class="text-[10px] text-emerald-300 mb-2.5">Suporta GeoJSON (.json, .geojson), KML (.kml) e Shapefile compactado (.zip contendo .shp, .shx, .dbf)</p>
                            <input type="file" id="file-upload" accept=".geojson,.json,.kml,.zip" class="block w-full text-xs text-emerald-200 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-brand-light file:text-white hover:file:bg-brand-orange transition cursor-pointer">
                            <button onclick="app.uiController.processarUpload()" class="mt-2.5 bg-brand-orange hover:bg-orange-600 text-white px-3 py-2 rounded-lg text-xs font-bold w-full transition shadow-md">Carregar Arquivo no Mapa</button>
                        </div>

                        <!-- Conectar WFS -->
                        <div class="bg-brand-green/40 p-4 rounded-xl border border-cyan-800/40">
                            <h3 class="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                                2. Conectar Serviço WFS (Vetor OGC - GetFeature)
                            </h3>
                            <p class="text-[10px] text-cyan-200/80 mb-2.5">Carrega dados vetoriais com suporte completo à inspeção de atributos.</p>
                            <input type="text" id="wfs-nome" placeholder="Nome de Exibição da Camada" class="w-full bg-[#08281e] border border-cyan-800/60 rounded-lg p-2 text-xs text-white mb-2 focus:border-cyan-400 outline-none">
                            <input type="text" id="wfs-url" placeholder="URL Base do Serviço WFS (ex: https://servidor/geoserver/wfs)" class="w-full bg-[#08281e] border border-cyan-800/60 rounded-lg p-2 text-xs text-white mb-2 focus:border-cyan-400 outline-none">
                            <input type="text" id="wfs-layer" placeholder="TypeName da Camada (ex: supesp:batalhoes)" class="w-full bg-[#08281e] border border-cyan-800/60 rounded-lg p-2 text-xs text-white mb-2.5 focus:border-cyan-400 outline-none">
                            <button id="btn-conectar-wfs" onclick="app.uiController.processarWFS()" class="bg-cyan-700 hover:bg-cyan-600 text-white px-3 py-2 rounded-lg text-xs font-bold w-full transition shadow-md">Conectar e Carregar WFS</button>
                        </div>

                        <!-- Conectar WMS -->
                        <div class="bg-brand-green/40 p-4 rounded-xl border border-brand-border/60">
                            <h3 class="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path></svg>
                                3. Conectar Serviço WMS (Raster/Tiles OGC)
                            </h3>
                            <input type="text" id="wms-nome" placeholder="Nome de Exibição da Camada" class="w-full bg-[#08281e] border border-brand-border rounded-lg p-2 text-xs text-white mb-2 focus:border-brand-orange outline-none">
                            <input type="text" id="wms-url" placeholder="URL do Serviço WMS (ex: https://servidor/wms)" class="w-full bg-[#08281e] border border-brand-border rounded-lg p-2 text-xs text-white mb-2 focus:border-brand-orange outline-none">
                            <input type="text" id="wms-layer" placeholder="Workspace:Layer (ex: supesp:manchas)" class="w-full bg-[#08281e] border border-brand-border rounded-lg p-2 text-xs text-white mb-2.5 focus:border-brand-orange outline-none">
                            <button onclick="app.uiController.processarWMS()" class="bg-emerald-700 hover:bg-emerald-600 text-white px-3 py-2 rounded-lg text-xs font-bold w-full transition shadow-md">Adicionar Camada WMS</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', html);
    }

    async processarUpload() {
        const fileInput = document.getElementById('file-upload');
        if (!fileInput.files.length) return alert("Selecione um arquivo primeiro.");

        try {
            const config = await this.layerManager.adicionarCamadaExternaArquivo(fileInput.files[0]);
            const container = document.getElementById('grupo-externas') || this.criarGrupoExternas();
            container.innerHTML += this.criarHTMLCheckbox(config, true);
            document.getElementById('modal-interop').remove();
        } catch(e) {
            alert("Erro ao processar arquivo. Verifique se o formato é válido.");
        }
    }

    async processarWFS() {
        const nome = document.getElementById('wfs-nome').value.trim();
        const url = document.getElementById('wfs-url').value.trim();
        const layer = document.getElementById('wfs-layer').value.trim();

        if(!nome || !url || !layer) return alert("Preencha todos os campos do WFS (Nome, URL e TypeName).");

        const btn = document.getElementById('btn-conectar-wfs');
        if (btn) {
            btn.disabled = true;
            btn.innerText = "Conectando ao servidor...";
        }

        try {
            const config = await this.layerManager.adicionarCamadaExternaWFS(nome, url, layer);
            const container = document.getElementById('grupo-externas') || this.criarGrupoExternas();
            container.innerHTML += this.criarHTMLCheckbox(config, true);
            document.getElementById('modal-interop').remove();
        } catch(e) {
            console.error("Erro WFS:", e);
            alert("Não foi possível conectar ao serviço WFS. Verifique se a URL e o TypeName estão corretos e se o servidor permite acesso (CORS).");
        } finally {
            if (btn) {
                btn.disabled = false;
                btn.innerText = "Conectar e Carregar WFS";
            }
        }
    }

    processarWMS() {
        const nome = document.getElementById('wms-nome').value.trim();
        const url = document.getElementById('wms-url').value.trim();
        const layer = document.getElementById('wms-layer').value.trim();

        if(!nome || !url || !layer) return alert("Preencha todos os campos do WMS.");

        try {
            const config = this.layerManager.adicionarCamadaExternaWMS(nome, url, layer);
            const container = document.getElementById('grupo-externas') || this.criarGrupoExternas();
            container.innerHTML += this.criarHTMLCheckbox(config, true);
            document.getElementById('modal-interop').remove();
        } catch(e) {
            alert("Erro ao adicionar WMS.");
        }
    }

    criarGrupoExternas() {
        const html = `
            <div class="bg-brand-dark/70 rounded-xl border border-cyan-800/60 overflow-hidden mt-3 shadow-md">
                <button onclick="app.uiController.toggleGrupo('grupo-externas', this)" class="w-full flex justify-between items-center px-4 py-3 bg-cyan-950/40 text-xs font-bold text-white uppercase tracking-wider hover:bg-cyan-900/40 transition-colors">
                    <div class="flex items-center gap-2">
                        <span class="bg-cyan-400 w-2 h-2 rounded-full animate-pulse"></span> Camadas Externas (Interoperabilidade)
                    </div>
                    <svg class="toggle-icon w-4 h-4 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
                </button>
                <div id="grupo-externas" class="space-y-1 p-2 transition-all duration-300 overflow-hidden" style="max-height: 500px;"></div>
            </div>
        `;
        document.getElementById('catalogo-container').insertAdjacentHTML('beforeend', html);
        return document.getElementById('grupo-externas');
    }

    removerCamadaExternaUI(id) {
        this.layerManager.removerCamadaExterna(id);
        const label = document.getElementById(`label-${id}`);
        if(label) label.remove();
    }

    async processarUploadSidebar() {
        const fileInput = document.getElementById('sidebar-file-upload');
        if (!fileInput || !fileInput.files.length) {
            return alert("Por favor, selecione um arquivo espacial (.gpkg, .zip, .geojson, .kml) para carregar.");
        }
        const file = fileInput.files[0];
        try {
            const config = await this.layerManager.adicionarCamadaExternaArquivo(file);
            const container = document.getElementById('lista-camadas-externas') || document.getElementById('grupo-externas') || this.criarGrupoExternas();
            if (container) {
                container.innerHTML += this.criarHTMLCheckbox(config, true);
            }
            fileInput.value = '';
        } catch(e) {
            console.error("Erro no upload externo:", e);
            alert("Erro ao processar arquivo: " + (e.message || "Verifique se o formato e projeção são válidos."));
        }
    }

    async consultarGetCapabilitiesSidebar(tipo) {
        const inputUrl = document.getElementById(`sidebar-${tipo}-url`);
        const statusBox = document.getElementById(`status-${tipo}-descobrir`);
        const selectContainer = document.getElementById(`container-${tipo}-layers-select`);
        const selectEl = document.getElementById(`sidebar-${tipo}-select-layer`);

        const url = inputUrl?.value.trim();
        if (!url) {
            alert(`Por favor, insira a URL base do serviço ${tipo.toUpperCase()} primeiro.`);
            if (inputUrl) inputUrl.focus();
            return;
        }

        if (statusBox) {
            statusBox.classList.remove('hidden');
            statusBox.innerHTML = `<span class="animate-pulse text-amber-300">Consultando ${tipo.toUpperCase()} GetCapabilities...</span>`;
        }

        const res = await this.layerManager.consultarGetCapabilities(url, tipo);

        if (res.sucesso && res.camadas.length > 0) {
            if (statusBox) {
                statusBox.innerHTML = `<span class="text-emerald-400 font-semibold">✓ ${res.total} camada(s) encontrada(s)! Selecione abaixo:</span>`;
            }
            if (selectContainer && selectEl) {
                selectContainer.classList.remove('hidden');
                let optionsHtml = `<option value="">-- Selecione uma camada (${res.total} disponíveis) --</option>`;
                res.camadas.forEach(c => {
                    optionsHtml += `<option value="${c.name}" data-title="${c.title}">${c.title} (${c.name})</option>`;
                });
                selectEl.innerHTML = optionsHtml;
            }
        } else {
            if (statusBox) {
                statusBox.innerHTML = `<span class="text-amber-400 text-[10px] leading-tight block">${res.mensagem || 'Não foi possível listar automaticamente. Digite o nome da camada manualmente.'}</span>`;
            }
        }
    }

    onSelecionarCamadaDescoberta(tipo, selectEl) {
        const val = selectEl.value;
        if (!val) return;
        const opt = selectEl.options[selectEl.selectedIndex];
        const title = opt.getAttribute('data-title') || val;

        const inputLayer = document.getElementById(`sidebar-${tipo}-layer`);
        const inputNome = document.getElementById(`sidebar-${tipo}-nome`);

        if (inputLayer) inputLayer.value = val;
        if (inputNome) inputNome.value = title;
    }

    async processarWFSSidebar() {
        const nome = document.getElementById('sidebar-wfs-nome')?.value.trim();
        const url = document.getElementById('sidebar-wfs-url')?.value.trim();
        const layer = document.getElementById('sidebar-wfs-layer')?.value.trim();

        if (!nome || !url || !layer) {
            return alert("Preencha todos os campos do WFS (Nome, URL e TypeName/Camada).");
        }

        const btn = document.getElementById('btn-sidebar-conectar-wfs');
        if (btn) {
            btn.disabled = true;
            btn.innerText = "Conectando ao WFS...";
        }

        try {
            const config = await this.layerManager.adicionarCamadaExternaWFS(nome, url, layer);
            const container = document.getElementById('lista-camadas-externas') || document.getElementById('grupo-externas') || this.criarGrupoExternas();
            if (container) {
                container.innerHTML += this.criarHTMLCheckbox(config, true);
            }
            if (config.modoFallback && config.aviso) {
                alert(`Conexão OGC Realizada:\n${config.aviso}`);
            }
            if (document.getElementById('sidebar-wfs-nome')) document.getElementById('sidebar-wfs-nome').value = '';
            if (document.getElementById('sidebar-wfs-url')) document.getElementById('sidebar-wfs-url').value = '';
            if (document.getElementById('sidebar-wfs-layer')) document.getElementById('sidebar-wfs-layer').value = '';
            const statusBox = document.getElementById('status-wfs-descobrir');
            if (statusBox) statusBox.classList.add('hidden');
        } catch(e) {
            console.error("Erro WFS:", e);
            alert("Não foi possível conectar ao serviço WFS: " + (e.message || "Verifique a URL e parâmetros."));
        } finally {
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = `<svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg><span>Conectar e Carregar WFS</span>`;
            }
        }
    }

    processarWMSSidebar() {
        const nome = document.getElementById('sidebar-wms-nome')?.value.trim();
        const url = document.getElementById('sidebar-wms-url')?.value.trim();
        const layer = document.getElementById('sidebar-wms-layer')?.value.trim();

        if (!nome || !url || !layer) {
            return alert("Preencha todos os campos do WMS (Nome, URL e Layer/Workspace).");
        }

        try {
            const config = this.layerManager.adicionarCamadaExternaWMS(nome, url, layer);
            const container = document.getElementById('lista-camadas-externas') || document.getElementById('grupo-externas') || this.criarGrupoExternas();
            if (container) {
                container.innerHTML += this.criarHTMLCheckbox(config, true);
            }
            if (document.getElementById('sidebar-wms-nome')) document.getElementById('sidebar-wms-nome').value = '';
            if (document.getElementById('sidebar-wms-url')) document.getElementById('sidebar-wms-url').value = '';
            if (document.getElementById('sidebar-wms-layer')) document.getElementById('sidebar-wms-layer').value = '';
            const statusBox = document.getElementById('status-wms-descobrir');
            if (statusBox) statusBox.classList.add('hidden');
        } catch(e) {
            console.error("Erro WMS:", e);
            alert("Erro ao adicionar camada WMS: " + (e.message || "Verifique os parâmetros informados."));
        }
    }

    /* =========================================================================
       MÓDULO DE DADOS ESPACIAIS RASTER: PROGRAMA BRASIL M.A.I.S. / PLANET
       ========================================================================= */
}

composeFeatures(UIController, UIControllerInteroperability);
