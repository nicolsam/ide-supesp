/** UIController: raster-files. */
class UIControllerRasterFiles {
    atualizarListaRasterExternosUI() {
        const container = document.getElementById('container-raster-externos');
        if (!container) return;

        const camadas = this.layerManager.getListaRasterExternas();
        if (!camadas || camadas.length === 0) {
            container.innerHTML = `
                <p class="text-[10px] text-emerald-400/60 italic text-center py-1.5 border border-dashed border-emerald-800/40 rounded-lg">
                    Nenhuma imagem externa ou serviço conectado.
                </p>
            `;
            return;
        }

        container.innerHTML = camadas.map(item => {
            let badgeHtml = '';
            let btnAcoesExtras = '';
            if (item.isGeoServico) {
                const isWms = item.tipo === 'geoservico_wms';
                badgeHtml = isWms
                    ? `<span class="px-1 py-0.2 rounded bg-cyan-950 border border-cyan-600 text-cyan-300 uppercase text-[8.5px] font-mono mr-1">WMS</span>`
                    : `<span class="px-1 py-0.2 rounded bg-amber-950 border border-amber-600 text-amber-300 uppercase text-[8.5px] font-mono mr-1">WMTS/XYZ</span>`;

                btnAcoesExtras = `
                    <button type="button" onclick="app.uiController.abrirJanelaAutenticacao('${item.id}')" class="p-1.5 rounded-lg hover:bg-emerald-900/60 text-emerald-300 hover:text-white transition cursor-pointer" title="Configurar Usuário / Senha de Acesso (HTTP Basic Auth)">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/></svg>
                    </button>
                `;
            } else {
                badgeHtml = `<span class="px-1 py-0.2 rounded bg-emerald-950 border border-emerald-700 text-emerald-300 uppercase text-[8.5px] font-mono mr-1">${item.tipo === 'geotiff' ? 'GeoTIFF' : 'WorldFile'}</span>`;
                btnAcoesExtras = `
                    <button type="button" onclick="app.uiController.zoomParaRasterExterna('${item.id}')" class="p-1.5 rounded-lg hover:bg-emerald-900/60 text-emerald-300 hover:text-white transition cursor-pointer" title="Enquadrar no Mapa (Zoom)">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7"/></svg>
                    </button>
                `;
            }

            return `
                <div class="bg-[#08281e] p-2.5 rounded-lg border border-brand-border space-y-2 animate-fade-in shadow-sm">
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-2 min-w-0 flex-1">
                            <input type="checkbox" id="check-raster-${item.id}" ${item.visivel ? 'checked' : ''} onchange="app.uiController.toggleVisibilidadeRasterExterna('${item.id}', this.checked)" class="w-4 h-4 accent-brand-orange rounded cursor-pointer shrink-0">
                            <div class="min-w-0 flex-1">
                                <span class="text-xs font-bold text-white block leading-snug break-words" title="${item.nome}">${item.nome}</span>
                                <span class="text-[9.5px] text-emerald-400/80 block leading-snug break-words font-medium">
                                    ${badgeHtml}
                                    ${item.info || ''}
                                </span>
                            </div>
                        </div>
                        <div class="flex items-center gap-1 shrink-0">
                            ${btnAcoesExtras}
                            <button type="button" onclick="app.uiController.removerRasterExterna('${item.id}')" class="p-1.5 rounded-lg hover:bg-red-950 text-red-400 hover:text-red-300 transition cursor-pointer" title="Remover Camada">
                                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                            </button>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 pt-1 border-t border-brand-border/40">
                        <span class="text-[9.5px] text-emerald-300/80 font-semibold shrink-0">Opacidade:</span>
                        <input type="range" min="0" max="100" value="${Math.round(item.opacidade * 100)}" oninput="app.uiController.onOpacidadeRasterExternaChange('${item.id}', this.value)" class="w-full accent-brand-orange cursor-pointer h-1.5">
                        <span id="label-opac-ext-${item.id}" class="text-[9.5px] font-mono text-white font-bold w-8 text-right">${Math.round(item.opacidade * 100)}%</span>
                    </div>
                </div>
            `;
        }).join('');

        // Expandir gaveta do grupo-raster para acomodar novos itens sem corte
        const grupo = document.getElementById('grupo-raster');
        if (grupo && grupo.style.maxHeight && grupo.style.maxHeight !== '0px') {
            grupo.style.maxHeight = (grupo.scrollHeight + 400) + 'px';
        }
    }

    toggleVisibilidadeRasterExterna(id, checked) {
        this.layerManager.toggleVisibilidadeRasterExterna(id, checked);
    }

    onOpacidadeRasterExternaChange(id, val) {
        const label = document.getElementById(`label-opac-ext-${id}`);
        if (label) label.textContent = `${val}%`;
        this.layerManager.setOpacidadeRasterExterna(id, parseFloat(val) / 100);
    }

    zoomParaRasterExterna(id) {
        this.layerManager.zoomParaRasterExterna(id);
    }

    removerRasterExterna(id) {
        if (!confirm("Deseja realmente remover esta camada de imagem do mapa?")) return;
        this.layerManager.removerCamadaRasterExterna(id);
        this.atualizarListaRasterExternosUI();
    }

    trocarAbaModalRaster(abaId) {
        ['aba-geotiff', 'aba-worldfile', 'aba-guia'].forEach(id => {
            const painel = document.getElementById(`painel-${id}`);
            const tabBtn = document.getElementById(`tab-btn-${id}`);
            if (painel) {
                if (id === abaId) {
                    painel.classList.remove('hidden');
                } else {
                    painel.classList.add('hidden');
                }
            }
            if (tabBtn) {
                if (id === abaId) {
                    tabBtn.classList.remove('border-transparent', 'text-emerald-300');
                    tabBtn.classList.add('border-brand-orange', 'text-brand-orange', 'font-bold');
                } else {
                    tabBtn.classList.remove('border-brand-orange', 'text-brand-orange', 'font-bold');
                    tabBtn.classList.add('border-transparent', 'text-emerald-300');
                }
            }
        });
    }

    abrirModalRasterExterno(abaInicial = 'geotiff') {
        const antigo = document.getElementById('modal-raster-externo');
        if (antigo) antigo.remove();

        const html = `
            <div id="modal-raster-externo" class="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 backdrop-blur-md p-4 no-print animate-fade-in">
                <div class="glass-panel w-full max-w-2xl rounded-2xl border border-brand-orange shadow-2xl overflow-hidden flex flex-col max-h-[92vh] bg-[#0a3528]/95">

                    <!-- Header do Modal -->
                    <div class="flex justify-between items-center p-4 border-b border-brand-border bg-gradient-to-r from-brand-green to-[#08281e]">
                        <div class="flex items-center gap-2.5">
                            <div class="p-2 rounded-xl bg-brand-orange/20 text-brand-orange border border-brand-orange/30">
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                                </svg>
                            </div>
                            <div>
                                <h3 class="text-base font-black text-white uppercase tracking-wider leading-tight">Adicionar Imagem Raster Georreferenciada</h3>
                                <p class="text-[11px] text-emerald-300">Upload simplificado de Ortomosaicos GeoTIFF (.tif) e Fotos de Drones em JPG (.jpg)</p>
                            </div>
                        </div>
                        <button onclick="document.getElementById('modal-raster-externo').remove()" class="text-emerald-400 hover:text-white p-1.5 rounded-lg hover:bg-emerald-900/50 transition cursor-pointer">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
                        </button>
                    </div>

                    <!-- Navegação por Abas -->
                    <div class="flex border-b border-brand-border bg-[#08281e]/80 text-xs px-4">
                        <button id="tab-btn-aba-geotiff" onclick="app.uiController.trocarAbaModalRaster('aba-geotiff')" class="py-3 px-3.5 border-b-2 border-brand-orange text-brand-orange font-bold flex items-center gap-1.5 transition cursor-pointer">
                            <span>1. Ortomosaico GeoTIFF (.tif, .geotiff)</span>
                        </button>
                        <button id="tab-btn-aba-worldfile" onclick="app.uiController.trocarAbaModalRaster('aba-worldfile')" class="py-3 px-3.5 border-b-2 border-transparent text-emerald-300 hover:text-white font-medium flex items-center gap-1.5 transition cursor-pointer">
                            <span>2. Imagem Drone JPG (.jpg, .jpeg)</span>
                        </button>
                        <button id="tab-btn-aba-guia" onclick="app.uiController.trocarAbaModalRaster('aba-guia')" class="py-3 px-3.5 border-b-2 border-transparent text-emerald-300 hover:text-white font-medium flex items-center gap-1.5 transition cursor-pointer">
                            <span>3. Guia de Formatos</span>
                        </button>
                    </div>

                    <!-- Conteúdo das Abas (Scrollável) -->
                    <div class="p-5 overflow-y-auto space-y-4 flex-1">

                        <!-- ABA 1: GEOTIFF -->
                        <div id="painel-aba-geotiff" class="space-y-4">
                            <div class="bg-emerald-950/40 p-3.5 rounded-xl border border-emerald-800/60 text-xs text-emerald-200 leading-relaxed">
                                <div class="flex items-center gap-2 text-brand-orange font-bold text-xs uppercase mb-1">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                                    <span>Georreferenciamento Automático de Drones (GeoTIFF)</span>
                                </div>
                                <p>
                                    O formato <b>GeoTIFF (.tif / .geotiff)</b> é gerado por softwares de aerofotogrametria de drones (ex: <i>WebODM, Pix4D, DJI Terra, Agisoft Metashape</i>). As coordenadas e a projeção cartográfica (como <b>SIRGAS 2000 UTM 24S / EPSG:31984</b> ou <b>WGS 84</b>) ficam guardadas no arquivo e são lidas automaticamente.
                                </p>
                            </div>

                            <div>
                                <label class="block text-[11px] font-bold uppercase text-emerald-300 mb-1.5">Selecione o arquivo GeoTIFF (.tif, .tiff ou .geotiff):</label>
                                <input type="file" id="input-geotiff-file" accept=".tif,.tiff,.geotif,.geotiff" onchange="const f = this.files[0]; if(f) document.getElementById('input-geotiff-nome').value = f.name.replace(/\.[^/.]+$/, '');" class="block w-full text-xs text-emerald-200 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-brand-orange file:text-white hover:file:bg-orange-600 transition cursor-pointer bg-[#08281e] p-2 rounded-xl border border-brand-border">
                            </div>

                            <div>
                                <label class="block text-[11px] font-bold uppercase text-emerald-300 mb-1">Nome de Exibição da Camada (Opcional):</label>
                                <input type="text" id="input-geotiff-nome" placeholder="Ex: Ortomosaico_Drone_AIS_10" class="w-full bg-[#08281e] border border-brand-border rounded-lg p-2.5 text-xs text-white focus:border-brand-orange outline-none font-medium">
                            </div>

                            <div id="status-geotiff-upload" class="hidden text-xs text-brand-orange animate-pulse bg-brand-orange/10 p-2.5 rounded-lg border border-brand-orange/30 text-center font-bold"></div>

                            <button type="button" id="btn-submit-geotiff" onclick="app.uiController.processarUploadGeoTIFF()" class="w-full bg-gradient-to-r from-brand-orange to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs shadow-lg transition flex items-center justify-center gap-2 cursor-pointer active:scale-98">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
                                <span>Carregar GeoTIFF no Mapa</span>
                            </button>
                        </div>

                        <!-- ABA 2: IMAGEM COM WORLD FILE OU BOUNDS -->
                        <div id="painel-aba-worldfile" class="hidden space-y-4">
                            <div class="bg-cyan-950/40 p-3.5 rounded-xl border border-cyan-800/60 text-xs text-cyan-200 leading-relaxed">
                                <div class="flex items-center gap-2 text-cyan-300 font-bold text-xs uppercase mb-1">
                                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"/></svg>
                                    <span>Fotos e Ortofotos em JPG de Drone com World File (.jgw, .wld, .tfw)</span>
                                </div>
                                <p>
                                    Para fotos aéreas capturadas por drones no formato <b>JPG / JPEG</b>, envie a imagem acompanhada de seu respectivo arquivo de coordenadas (<b>World File .jgw ou .wld</b>) ou informe as coordenadas limites manuais.
                                </p>
                            </div>

                            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label class="block text-[11px] font-bold uppercase text-emerald-300 mb-1.5">1. Arquivo de Imagem JPG do Drone:</label>
                                    <input type="file" id="input-wf-image-file" accept=".jpg,.jpeg,.png,.tif,.tiff,.jp2,.img,.ecw" onchange="const f = this.files[0]; if(f) document.getElementById('input-wf-nome').value = f.name.replace(/\.[^/.]+$/, '');" class="block w-full text-xs text-emerald-200 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-cyan-700 file:text-white hover:file:bg-cyan-600 transition cursor-pointer bg-[#08281e] p-2 rounded-xl border border-brand-border">
                                    <span class="text-[9.5px] text-emerald-400/70 block mt-1">Formato principal: .jpg / .jpeg</span>
                                </div>

                                <div>
                                    <label class="block text-[11px] font-bold uppercase text-emerald-300 mb-1.5">2. Arquivo World File (.jgw, .wld, .tfw):</label>
                                    <input type="file" id="input-wf-file" accept=".jgw,.wld,.tfw,.points,.txt" class="block w-full text-xs text-emerald-200 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-emerald-700 file:text-white hover:file:bg-emerald-600 transition cursor-pointer bg-[#08281e] p-2 rounded-xl border border-brand-border">
                                    <span class="text-[9.5px] text-emerald-400/70 block mt-1">Exemplo: foto_drone.jgw ou foto_drone.wld</span>
                                </div>
                            </div>

                            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label class="block text-[11px] font-bold uppercase text-emerald-300 mb-1">Nome de Exibição:</label>
                                    <input type="text" id="input-wf-nome" placeholder="Ex: Foto_Drone_Operacao" class="w-full bg-[#08281e] border border-brand-border rounded-lg p-2.5 text-xs text-white focus:border-brand-orange outline-none font-medium">
                                </div>

                                <div>
                                    <label class="block text-[11px] font-bold uppercase text-emerald-300 mb-1">Sistema de Coordenadas (CRS):</label>
                                    <select id="select-wf-crs" class="w-full bg-[#08281e] border border-brand-border rounded-lg p-2.5 text-xs text-white focus:border-brand-orange outline-none font-semibold">
                                        <option value="EPSG:31984" selected>SIRGAS 2000 / UTM zone 24S (Padrão Ceará)</option>
                                        <option value="EPSG:4674">SIRGAS 2000 Geográfico (Graus decimais)</option>
                                        <option value="EPSG:4326">WGS 84 (GPS / Graus decimais)</option>
                                        <option value="EPSG:3857">Web Mercator (Métricas globais)</option>
                                        <option value="EPSG:29184">SAD69 / UTM zone 24S</option>
                                    </select>
                                </div>
                            </div>

                            <!-- Limites Manuais Opcionais (Fallback) -->
                            <details class="bg-[#08281e] p-3 rounded-xl border border-brand-border text-xs">
                                <summary class="font-bold text-emerald-300 cursor-pointer select-none">Ou definir Bounding Box manual (caso não possua World File):</summary>
                                <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2.5">
                                    <div>
                                        <label class="text-[10px] text-emerald-400 block font-semibold">Norte (Lat Máx):</label>
                                        <input type="number" step="any" id="input-bbox-norte" placeholder="-3.7000" class="w-full bg-brand-dark border border-brand-border rounded p-1.5 text-xs text-white font-mono">
                                    </div>
                                    <div>
                                        <label class="text-[10px] text-emerald-400 block font-semibold">Sul (Lat Mín):</label>
                                        <input type="number" step="any" id="input-bbox-sul" placeholder="-3.8500" class="w-full bg-brand-dark border border-brand-border rounded p-1.5 text-xs text-white font-mono">
                                    </div>
                                    <div>
                                        <label class="text-[10px] text-emerald-400 block font-semibold">Oeste (Lng Mín):</label>
                                        <input type="number" step="any" id="input-bbox-oeste" placeholder="-38.6000" class="w-full bg-brand-dark border border-brand-border rounded p-1.5 text-xs text-white font-mono">
                                    </div>
                                    <div>
                                        <label class="text-[10px] text-emerald-400 block font-semibold">Leste (Lng Máx):</label>
                                        <input type="number" step="any" id="input-bbox-leste" placeholder="-38.4500" class="w-full bg-brand-dark border border-brand-border rounded p-1.5 text-xs text-white font-mono">
                                    </div>
                                </div>
                            </details>

                            <div id="status-wf-upload" class="hidden text-xs text-cyan-300 animate-pulse bg-cyan-900/30 p-2.5 rounded-lg border border-cyan-600/40 text-center font-bold"></div>

                            <button type="button" id="btn-submit-wf" onclick="app.uiController.processarUploadImagemWorldFile()" class="w-full bg-gradient-to-r from-cyan-700 to-cyan-600 hover:from-cyan-600 hover:to-cyan-500 text-white font-bold py-2.5 px-4 rounded-xl text-xs shadow-lg transition flex items-center justify-center gap-2 cursor-pointer active:scale-98">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
                                <span>Carregar Imagem de Drone no Mapa</span>
                            </button>
                        </div>

                        <!-- ABA 3: GUIA DE FORMATOS -->
                        <div id="painel-aba-guia" class="hidden space-y-3.5 text-xs text-emerald-200">
                            <div class="bg-[#08281e] p-3.5 rounded-xl border border-brand-border space-y-1.5">
                                <h4 class="font-bold text-brand-orange text-sm flex items-center gap-1.5">
                                    <span>📁 TIF / TIFF (GeoTIFF de Drones)</span>
                                    <span class="text-[9px] bg-emerald-900 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-700">Padrão Ouro</span>
                                </h4>
                                <p class="leading-relaxed">
                                    É o padrão aberto universal mais recomendado para drones. Todas as coordenadas geográficas, resolução e metadados estão gravados internamente no cabeçalho do arquivo. É lido instantaneamente sem requerer arquivos adicionais.
                                </p>
                            </div>

                            <div class="bg-[#08281e] p-3.5 rounded-xl border border-brand-border space-y-1.5">
                                <h4 class="font-bold text-cyan-300 text-sm">📁 JPG + World File (.jgw / .wld)</h4>
                                <p class="leading-relaxed">
                                    Fotos aéreas capturadas por drones em JPG possuem alta fidelidade visual e tamanho compacto. Acompanhadas do arquivo World File (.jgw ou .wld de 6 linhas afins), são sobrepostas com precisão milimétrica sobre a cartografia.
                                </p>
                            </div>

                            <div class="bg-[#08281e] p-3.5 rounded-xl border border-brand-border space-y-1.5">
                                <h4 class="font-bold text-emerald-400 text-sm">📁 Outros Formatos (ECW, JP2, IMG)</h4>
                                <p class="leading-relaxed">
                                    Para arquivos legados ou comprimidos, você pode carregá-los na Aba 2 informando as coordenadas ou convertê-los previamente para GeoTIFF no QGIS com apenas dois cliques (<i>Raster > Converter > Salvar como GeoTIFF</i>).
                                </p>
                            </div>
                        </div>

                    </div>

                    <!-- Footer do Modal -->
                    <div class="flex justify-end items-center p-3.5 border-t border-brand-border bg-[#08281e] gap-2">
                        <button onclick="document.getElementById('modal-raster-externo').remove()" class="px-4 py-2 rounded-xl text-xs font-bold text-gray-300 hover:text-white bg-gray-800 hover:bg-gray-700 transition cursor-pointer">
                            Fechar
                        </button>
                    </div>

                </div>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', html);

        // Selecionar aba inicial conforme o parâmetro
        if (abaInicial === 'jpg' || abaInicial === 'worldfile' || abaInicial === 'aba-worldfile') {
            this.trocarAbaModalRaster('aba-worldfile');
        } else if (abaInicial === 'guia' || abaInicial === 'aba-guia') {
            this.trocarAbaModalRaster('aba-guia');
        } else {
            this.trocarAbaModalRaster('aba-geotiff');
        }
    }

    async processarUploadGeoTIFF() {
        const fileInput = document.getElementById('input-geotiff-file');
        const nomeInput = document.getElementById('input-geotiff-nome');
        const btn = document.getElementById('btn-submit-geotiff');
        const statusEl = document.getElementById('status-geotiff-upload');

        if (!fileInput || !fileInput.files.length) {
            return alert("Selecione um arquivo GeoTIFF (.tif ou .tiff).");
        }

        const file = fileInput.files[0];
        const nome = (nomeInput && nomeInput.value.trim()) ? nomeInput.value.trim() : file.name.replace(/\.[^/.]+$/, "");

        if (btn) {
            btn.innerHTML = `<svg class="w-4 h-4 animate-spin inline mr-1.5" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Processando GeoTIFF...`;
            btn.disabled = true;
        }
        if (statusEl) {
            statusEl.classList.remove('hidden');
            statusEl.textContent = "Lendo metadados e decodificando bandas raster...";
        }

        try {
            const arrayBuffer = await file.arrayBuffer();
            await this.layerManager.adicionarGeoTIFF(nome, arrayBuffer);
            this.atualizarListaRasterExternosUI();

            const modal = document.getElementById('modal-raster-externo');
            if (modal) modal.remove();

            alert(`Camada GeoTIFF "${nome}" carregada com sucesso no mapa!`);
        } catch (err) {
            console.error("Erro ao carregar GeoTIFF:", err);
            alert("Erro ao processar GeoTIFF: " + (err.message || err));
        } finally {
            if (btn) {
                btn.innerHTML = `<span>Carregar GeoTIFF no Mapa</span>`;
                btn.disabled = false;
            }
            if (statusEl) statusEl.classList.add('hidden');
        }
    }

    async processarUploadImagemWorldFile() {
        const fileImgInput = document.getElementById('input-wf-image-file');
        const fileWfInput = document.getElementById('input-wf-file');
        const nomeInput = document.getElementById('input-wf-nome');
        const crsSelect = document.getElementById('select-wf-crs');
        const btn = document.getElementById('btn-submit-wf');
        const statusEl = document.getElementById('status-wf-upload');

        const inNorte = document.getElementById('input-bbox-norte');
        const inSul = document.getElementById('input-bbox-sul');
        const inLeste = document.getElementById('input-bbox-leste');
        const inOeste = document.getElementById('input-bbox-oeste');

        if (!fileImgInput || !fileImgInput.files.length) {
            return alert("Selecione um arquivo de imagem (.jp2, .img, .ecw, .jpg, .png ou .tif).");
        }

        const imgFile = fileImgInput.files[0];
        const nome = (nomeInput && nomeInput.value.trim()) ? nomeInput.value.trim() : imgFile.name.replace(/\.[^/.]+$/, "");
        const crsCode = crsSelect ? crsSelect.value : 'EPSG:31984';

        let boundsManual = null;
        if (inNorte && inSul && inLeste && inOeste && inNorte.value && inSul.value && inLeste.value && inOeste.value) {
            const n = parseFloat(inNorte.value);
            const s = parseFloat(inSul.value);
            const l = parseFloat(inLeste.value);
            const o = parseFloat(inOeste.value);
            if (!isNaN(n) && !isNaN(s) && !isNaN(l) && !isNaN(o)) {
                boundsManual = [s, o, n, l];
            }
        }

        let worldFileText = null;
        if (fileWfInput && fileWfInput.files.length) {
            worldFileText = await fileWfInput.files[0].text();
        }

        if (!worldFileText && !boundsManual) {
            return alert("Por favor, selecione o arquivo World File (.tfw, .j2w, .wld) correspondente ou informe os limites de coordenadas.");
        }

        if (btn) {
            btn.innerHTML = `<svg class="w-4 h-4 animate-spin inline mr-1.5" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Georreferenciando...`;
            btn.disabled = true;
        }
        if (statusEl) {
            statusEl.classList.remove('hidden');
            statusEl.textContent = "Calculando extensão espacial e projetando...";
        }

        try {
            const dataUrl = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = () => reject(new Error("Falha ao ler o arquivo de imagem."));
                reader.readAsDataURL(imgFile);
            });

            await this.layerManager.adicionarImagemRaster(nome, dataUrl, worldFileText, crsCode, boundsManual);
            this.atualizarListaRasterExternosUI();

            const modal = document.getElementById('modal-raster-externo');
            if (modal) modal.remove();

            alert(`Camada raster "${nome}" adicionada com sucesso no mapa!`);
        } catch (err) {
            console.error("Erro ao carregar imagem com World File:", err);
            alert("Erro ao processar imagem: " + (err.message || err));
        } finally {
            if (btn) {
                btn.innerHTML = `<span>Carregar Imagem no Mapa</span>`;
                btn.disabled = false;
            }
            if (statusEl) statusEl.classList.add('hidden');
        }
    }
}

composeFeatures(UIController, UIControllerRasterFiles);
