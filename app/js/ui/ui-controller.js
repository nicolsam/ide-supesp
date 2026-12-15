/** UIController: orchestration and shared state. Feature modules load before bootstrap. */
export class UIController {
    constructor(layerManager, mapCore) {
        this.layerManager = layerManager;
        this.mapCore = mapCore;
        this.layerManager.onSelectionChange = this.atualizarPainelAtributos.bind(this);

        this.initUI();
    }

    initUI() {
        this.renderizarMenuCamadas();
        this.popularFiltrosTerritoriais();
        this.initRasterUI();

        // Limpar Seleção de Feições
        document.getElementById('btn-limpar-selecao')?.addEventListener('click', () => {
            this.layerManager.limparSelecao();
        });

        // Botões de Recolher / Expandir Barra Lateral (sem duplo evento)
        document.getElementById('btn-toggle-sidebar')?.addEventListener('click', () => {
            this.toggleSidebar();
        });
        document.getElementById('btn-open-sidebar')?.addEventListener('click', () => {
            this.toggleSidebar(true);
        });

        // Ferramenta de Filtro Territorial
        document.getElementById('btn-aplicar-filtro')?.addEventListener('click', () => {
            this.aplicarFiltroTerritorial();
        });
        document.getElementById('btn-limpar-filtro')?.addEventListener('click', () => {
            this.limparFiltroTerritorial();
        });
        document.getElementById('filtro-termo')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.aplicarFiltroTerritorial();
        });

        // Buscador Geocodificador Cartográfico
        document.getElementById('btn-buscar-mapa')?.addEventListener('click', () => {
            this.executarBuscaMapa();
        });
        document.getElementById('btn-limpar-busca')?.addEventListener('click', () => {
            this.limparBuscaMapa();
        });
        document.getElementById('input-busca-mapa')?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.executarBuscaMapa();
        });

        // Botão Cancelar Impressão
        document.getElementById('btn-cancelar-impressao')?.addEventListener('click', () => {
            this.sairModoImpressao();
        });

        // Recolhimento das caixas de RISP e AIS no Filtro Territorial
        const btnToggleRisp = document.getElementById('btn-toggle-risp-container');
        const containerRisp = document.getElementById('container-risp-checkboxes');
        const iconToggleRisp = document.getElementById('icon-toggle-risp');
        btnToggleRisp?.addEventListener('click', () => {
            containerRisp?.classList.toggle('hidden');
            const isHidden = containerRisp?.classList.contains('hidden');
            if (iconToggleRisp) iconToggleRisp.style.transform = isHidden ? 'rotate(-90deg)' : '';
        });

        const btnToggleAis = document.getElementById('btn-toggle-ais-container');
        const containerAis = document.getElementById('container-ais-checkboxes');
        const iconToggleAis = document.getElementById('icon-toggle-ais');
        btnToggleAis?.addEventListener('click', () => {
            containerAis?.classList.toggle('hidden');
            const isHidden = containerAis?.classList.contains('hidden');
            if (iconToggleAis) iconToggleAis.style.transform = isHidden ? 'rotate(-90deg)' : '';
        });

        // Recolhimento do Painel de Inspeção de Dados
        const btnToggleInspecao = document.getElementById('btn-toggle-inspecao');
        const containerInspecao = document.getElementById('container-inspecao-conteudo');
        const iconToggleInspecao = document.getElementById('icon-toggle-inspecao');
        btnToggleInspecao?.addEventListener('click', (e) => {
            e.stopPropagation();
            if (containerInspecao) {
                const isHidden = containerInspecao.style.maxHeight === '0px';
                if (isHidden) {
                    containerInspecao.style.maxHeight = '400px';
                    if (iconToggleInspecao) iconToggleInspecao.style.transform = '';
                } else {
                    containerInspecao.style.maxHeight = '0px';
                    if (iconToggleInspecao) iconToggleInspecao.style.transform = 'rotate(-90deg)';
                }
            }
        });

        // Fechar seleção ao clicar em área vazia do mapa
        this.layerManager.map.on('click', () => {
            this.layerManager.limparSelecao();
        });

        // Atualizar decorações do relatório ao mover/dar zoom no mapa enquanto em modo impressão
        this.layerManager.map.on('moveend', () => {
            if (document.body.classList.contains('modo-impressao')) {
                this.atualizarDecoracoesImpressao();
            }
        });

        // Inicializar configurações de Enquadramento de Impressão
        this.modoEnquadramento = 'paisagem';
        this.alturaLivreMm = 115;
    }

    toggleSidebar(forcarAberto) {
        const sidebar = document.getElementById('sidebar-panel');
        const btnOpen = document.getElementById('btn-open-sidebar');

        if (typeof forcarAberto === 'boolean') {
            if (forcarAberto) {
                sidebar?.classList.remove('sidebar-collapsed');
                btnOpen?.classList.add('hidden');
            } else {
                sidebar?.classList.add('sidebar-collapsed');
                btnOpen?.classList.remove('hidden');
            }
        } else {
            sidebar?.classList.toggle('sidebar-collapsed');
            const isClosed = sidebar?.classList.contains('sidebar-collapsed');
            if (isClosed) {
                btnOpen?.classList.remove('hidden');
            } else {
                btnOpen?.classList.add('hidden');
            }
        }

        setTimeout(() => {
            this.layerManager.map.invalidateSize();
        }, 360);
    }

    // --- Lógica de Filtro Territorial e de Atributos ---

    formatarLabel(campo) {
        if (!campo) return '';
        return String(campo)
            .replace(/_/g, ' ')
            .replace(/\b\w/g, l => l.toUpperCase());
    }
}
