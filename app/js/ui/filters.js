import { IDEConfig } from '../config/app-config.js';

/** UIController: filters. */
export class UIControllerFilters {
    popularFiltrosTerritoriais() {
        const containerRisp = document.getElementById('container-risp-checkboxes');
        const containerAis = document.getElementById('container-ais-checkboxes');
        const badgeRisp = document.getElementById('risp-count-badge');
        const badgeAis = document.getElementById('ais-count-badge');

        if (!containerRisp || !containerAis || !IDEConfig.regioesCeara) return;

        // 1. Preencher Caixinhas (Checkboxes) de RISP (Sem reticências / Sem truncate)
        containerRisp.innerHTML = '';
        IDEConfig.regioesCeara.risp.forEach(r => {
            const label = document.createElement('label');
            label.className = 'flex items-center gap-1.5 p-1 rounded hover:bg-white/5 cursor-pointer text-[10px] text-emerald-100 select-none';
            label.innerHTML = `
                <input type="checkbox" value="${r}" class="accent-[#f97316] risp-cb cursor-pointer shrink-0">
                <span class="leading-tight break-words" title="${r}">${r}</span>
            `;
            containerRisp.appendChild(label);
        });

        // 2. Preencher Caixinhas (Checkboxes) de AIS
        containerAis.innerHTML = '';
        IDEConfig.regioesCeara.ais.forEach(a => {
            const label = document.createElement('label');
            label.className = 'flex items-center gap-1 p-0.5 rounded hover:bg-white/5 cursor-pointer text-[10px] text-emerald-100 select-none ais-label';
            label.dataset.risp = a.risp;
            label.innerHTML = `
                <input type="checkbox" value="${a.id}" class="accent-[#f97316] ais-cb cursor-pointer">
                <span>${a.id}</span>
            `;
            containerAis.appendChild(label);
        });

        // Atualizar Contadores e Interatividade entre RISP e AIS
        const atualizarContadores = () => {
            const rispSel = Array.from(document.querySelectorAll('.risp-cb:checked')).map(cb => cb.value);
            const aisSel = Array.from(document.querySelectorAll('.ais-cb:checked')).map(cb => cb.value);

            if (badgeRisp) badgeRisp.innerText = `(${rispSel.length} sel.)`;
            if (badgeAis) badgeAis.innerText = `(${aisSel.length} sel.)`;

            // Se houver RISP(s) selecionada(s), destacar/filtrar as AIS correspondentes
            document.querySelectorAll('.ais-label').forEach(lbl => {
                const rispDestaAis = lbl.dataset.risp;
                if (rispSel.length === 0 || rispSel.includes(rispDestaAis)) {
                    lbl.style.opacity = '1';
                    lbl.style.pointerEvents = 'auto';
                } else {
                    lbl.style.opacity = '0.35';
                }
            });
        };

        containerRisp.addEventListener('change', atualizarContadores);
        containerAis.addEventListener('change', atualizarContadores);

        // Botões de Ação Rápida para RISP
        document.getElementById('btn-risp-todas')?.addEventListener('click', () => {
            document.querySelectorAll('.risp-cb').forEach(cb => cb.checked = true);
            atualizarContadores();
        });
        document.getElementById('btn-risp-nenhuma')?.addEventListener('click', () => {
            document.querySelectorAll('.risp-cb').forEach(cb => cb.checked = false);
            atualizarContadores();
        });

        // Botões de Ação Rápida para AIS
        document.getElementById('btn-ais-todas')?.addEventListener('click', () => {
            document.querySelectorAll('.ais-cb').forEach(cb => {
                const parent = cb.closest('.ais-label');
                if (!parent || parent.style.opacity !== '0.35') {
                    cb.checked = true;
                }
            });
            atualizarContadores();
        });
        document.getElementById('btn-ais-nenhuma')?.addEventListener('click', () => {
            document.querySelectorAll('.ais-cb').forEach(cb => cb.checked = false);
            atualizarContadores();
        });
    }

    aplicarFiltroTerritorial() {
        const risp = Array.from(document.querySelectorAll('.risp-cb:checked')).map(cb => cb.value);
        const ais = Array.from(document.querySelectorAll('.ais-cb:checked')).map(cb => cb.value);
        const forca = document.getElementById('filtro-forca')?.value || '';

        const resultado = this.layerManager.filtrarCamadas({ risp, ais, forca });

        const badge = document.getElementById('filtro-badge');
        const statusTexto = document.getElementById('filtro-status-texto');

        if (resultado.count > 0) {
            if (badge) badge.classList.remove('hidden');
            if (statusTexto) {
                statusTexto.classList.remove('hidden');
                statusTexto.innerText = `${resultado.count} feições encontradas e destacadas. Feições externas ocultadas.`;
                statusTexto.style.color = '#34d399';
            }
        } else if (risp.length || ais.length || forca) {
            if (badge) badge.classList.remove('hidden');
            if (statusTexto) {
                statusTexto.classList.remove('hidden');
                statusTexto.innerText = 'Nenhuma feição encontrada com os filtros especificados.';
                statusTexto.style.color = '#f87171';
            }
        } else {
            this.limparFiltroTerritorial();
        }
    }

    limparFiltroTerritorial() {
        document.querySelectorAll('.risp-cb').forEach(cb => cb.checked = false);
        document.querySelectorAll('.ais-cb').forEach(cb => cb.checked = false);
        document.querySelectorAll('.ais-label').forEach(lbl => {
            lbl.style.opacity = '1';
            lbl.style.pointerEvents = 'auto';
        });

        const badgeRisp = document.getElementById('risp-count-badge');
        const badgeAis = document.getElementById('ais-count-badge');
        if (badgeRisp) badgeRisp.innerText = '(0 sel.)';
        if (badgeAis) badgeAis.innerText = '(0 sel.)';

        const selectForca = document.getElementById('filtro-forca');
        if (selectForca) selectForca.value = '';

        const badge = document.getElementById('filtro-badge');
        const statusTexto = document.getElementById('filtro-status-texto');
        if (badge) badge.classList.add('hidden');
        if (statusTexto) statusTexto.classList.add('hidden');

        this.layerManager.limparFiltro();
    }

    // --- Lógica de Busca Geocodificada ---

    async executarBuscaMapa() {
        const input = document.getElementById('input-busca-mapa');
        const btnLimpar = document.getElementById('btn-limpar-busca');
        const termo = input?.value.trim();
        if (!termo) return;

        const btnBuscar = document.getElementById('btn-buscar-mapa');
        if (btnBuscar) {
            btnBuscar.disabled = true;
            btnBuscar.innerText = '...';
        }

        const res = await this.mapCore.buscarLocalizacao(termo);

        if (btnBuscar) {
            btnBuscar.disabled = false;
            btnBuscar.innerText = 'Buscar';
        }

        if (res.sucesso) {
            btnLimpar?.classList.remove('hidden');
        } else {
            alert(res.mensagem || 'Local não encontrado.');
        }
    }

    limparBuscaMapa() {
        const input = document.getElementById('input-busca-mapa');
        const btnLimpar = document.getElementById('btn-limpar-busca');
        if (input) input.value = '';
        btnLimpar?.classList.add('hidden');
        this.mapCore.limparBusca();
    }
}
