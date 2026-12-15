import { IDELayers } from './layers.js';

/**
 * Configuração Global da Infraestrutura de Dados Espaciais (IDE)
 * Aqui são definidos os parâmetros de camadas, cores, dicionários de dados e metadados.
 */

export const IDEConfig = {
    // Cores padronizadas da instituição
    cores: {
        sspds: '#f97316', // Laranja
        pm: '#22c55e',    // Verde
        cbm: '#ef4444',   // Vermelho
        pc: '#1e293b',    // Escuro / Ardósia
        pefoce: '#3b82f6', // Azul
        primaryBg: '#08281e',
        sidebarBg: '#0a3528',
        border: '#134e3b'
    },

    // Configurações do Mapa Base (Sem API Keys)
    versao: '2026.09.23',

    // Configurações do Mapa Base (Serviços Oficiais ArcGIS Online com Acesso Livre)
    mapa: {
        centroInicial: [-5.20, -39.33], // Ceará
        zoomInicial: 7,
        basemaps: {
            'esri_gray': 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
            'street': 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
            'satelite': 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            'topo': 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}'
        }
    },

    // Ícones SVG Modernos e Temáticos para Forças de Segurança e Territórios
    icones: {
        pm: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-full h-full"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 3.25l1.62 3.28 3.62.53-2.62 2.55.62 3.6-3.24-1.7-3.24 1.7.62-3.6-2.62-2.55 3.62-.53L12 4.25z"/></svg>`,
        cbm: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-full h-full"><path d="M12 2C9.5 6 12 8.5 10 11c-.8-1.2-1-2.5-.5-4-2.5 1.5-4.5 4.5-4.5 8 0 3.87 3.13 7 7 7s7-3.13 7-7c0-4.5-3-7.5-7-13zm0 17c-2.21 0-4-1.79-4-4 0-1.66 1.34-3 3-4 .5 1.5 1.5 2 2.5 1.5.5 1.5 1 2.5.5 3.5 1-.5 1.5-1.5 1.5-2.5 1 1 1.5 2.5.5 4.5-1 1-2 1.5-3.5 1.5z"/></svg>`,
        pc: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-full h-full"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 3.18l6 2.67v4.24c0 4.1-2.56 7.9-6 8.82-3.44-.92-6-4.72-6-8.82V6.85l6-2.67zM11 7v3.08c-.6.18-1.07.65-1.25 1.25H8v1.34h1.75c.18.6.65 1.07 1.25 1.25V17h2v-3.08c.6-.18 1.07-.65 1.25-1.25H16v-1.34h-1.75c-.18-.6-.65-1.07-1.25-1.25V7h-2zm1 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1z"/></svg>`,
        pefoce: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-full h-full"><path d="M19 19c-.55 0-1 .45-1 1v1H6v-1c0-.55-.45-1-1-1s-1 .45-1 1v2c0 .55.45 1 1 1h14c.55 0 1-.45 1-1v-2c0-.55-.45-1-1-1zm-9-4.14c.64.09 1.31.14 2 .14 3.03 0 5.67-1.46 7.07-3.71l-1.71-1c-.96 1.54-2.88 2.71-5.36 2.71-.56 0-1.11-.05-1.63-.15l-.37 2.01zM11 3.05l-4.5 7.79 1.73 1 4.5-7.79-1.73-1zm4.17 4.22l-1.73-1-3.46 6 1.73 1 3.46-6zM5.5 13c-1.38 0-2.5 1.12-2.5 2.5S4.12 18 5.5 18 8 16.88 8 15.5 6.88 13 5.5 13zm0 3c-.28 0-.5-.22-.5-.5s.22-.5.5-.5.5.22.5.5-.22.5-.5.5z"/></svg>`,
        ciops: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-full h-full"><circle cx="12" cy="12" r="3"/><path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49m11.31-2.82a10 10 0 0 1 0 14.14m-14.14 0a10 10 0 0 1 0-14.14"/></svg>`,
        risp: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-full h-full"><path d="M12 2L2 7l10 5 10-5-10-5zm0 8.75L4.5 7.5 12 3.75l7.5 3.75-7.5 3.25zM2 17l10 5 10-5-10-5-10 5zm10 2.75L4.5 16l7.5-3.75 7.5 3.75-7.5 3.75z"/></svg>`,
        ais: `<svg viewBox="0 0 24 24" fill="currentColor" class="w-full h-full"><path d="M12 2l8.5 5v10L12 22l-8.5-5V7L12 2zm0 2.31L5.5 8.12v7.76L12 19.69l6.5-3.81V8.12L12 4.31zM12 8a4 4 0 100 8 4 4 0 000-8zm0 2a2 2 0 110 4 2 2 0 010-4z"/></svg>`,
        poligono: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="w-full h-full"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`
    },

    // Catálogo de Camadas com Diferenciação Hierárquica Estrita
    camadas: IDELayers,

    // Lista Oficial das 8 RISPs e 34 AIS Reais do Ceará
    regioesCeara: {
        risp: [
            'RISP CAPITAL OESTE',
            'RISP CAPITAL LESTE',
            'RISP RMF OESTE',
            'RISP RMF LESTE',
            'RISP NORTE',
            'RISP NORDESTE',
            'RISP SUL',
            'RISP SUDESTE'
        ],
        ais: [
            { id: 'AIS 01', risp: 'RISP SUDESTE' },
            { id: 'AIS 02', risp: 'RISP SUL' },
            { id: 'AIS 03', risp: 'RISP NORTE' },
            { id: 'AIS 04', risp: 'RISP NORDESTE' },
            { id: 'AIS 05', risp: 'RISP CAPITAL OESTE' },
            { id: 'AIS 06', risp: 'RISP CAPITAL OESTE' },
            { id: 'AIS 07', risp: 'RISP NORTE' },
            { id: 'AIS 08', risp: 'RISP CAPITAL LESTE' },
            { id: 'AIS 09', risp: 'RISP SUDESTE' },
            { id: 'AIS 10', risp: 'RISP SUL' },
            { id: 'AIS 11', risp: 'RISP NORDESTE' },
            { id: 'AIS 12', risp: 'RISP RMF OESTE' },
            { id: 'AIS 13', risp: 'RISP SUL' },
            { id: 'AIS 14', risp: 'RISP RMF LESTE' },
            { id: 'AIS 15', risp: 'RISP RMF LESTE' },
            { id: 'AIS 16', risp: 'RISP CAPITAL LESTE' },
            { id: 'AIS 17', risp: 'RISP CAPITAL OESTE' },
            { id: 'AIS 18', risp: 'RISP CAPITAL OESTE' },
            { id: 'AIS 19', risp: 'RISP CAPITAL LESTE' },
            { id: 'AIS 20', risp: 'RISP CAPITAL OESTE' },
            { id: 'AIS 21', risp: 'RISP CAPITAL OESTE' },
            { id: 'AIS 22', risp: 'RISP CAPITAL LESTE' },
            { id: 'AIS 23', risp: 'RISP RMF OESTE' },
            { id: 'AIS 24', risp: 'RISP RMF LESTE' },
            { id: 'AIS 25', risp: 'RISP RMF LESTE' },
            { id: 'AIS 26', risp: 'RISP RMF OESTE' },
            { id: 'AIS 27', risp: 'RISP NORTE' },
            { id: 'AIS 28', risp: 'RISP NORTE' },
            { id: 'AIS 29', risp: 'RISP NORDESTE' },
            { id: 'AIS 30', risp: 'RISP SUDESTE' },
            { id: 'AIS 31', risp: 'RISP SUDESTE' },
            { id: 'AIS 32', risp: 'RISP SUL' },
            { id: 'AIS 33', risp: 'RISP SUL' },
            { id: 'AIS 34', risp: 'RISP SUL' }
        ]
    },

    // Forças e Órgãos de Segurança para Filtro por Atributo
    forcasSeguranca: [
        { id: 'PMCE', nome: 'Polícia Militar (PMCE)', prefixos: ['p_bpm', 'p_cia_bpm', 'crpm', 'bpm', 'cia_bpm'] },
        { id: 'CBMCE', nome: 'Corpo de Bombeiros (CBMCE)', prefixos: ['p_bbm', 'p_cia_bbm', 'crcbm', 'bbm', 'cia_bbm'] },
        { id: 'PCCE', nome: 'Polícia Civil (PCCE)', prefixos: ['p_del_sec', 'p_del_unid', 'dep_reg', 'del_sec', 'del_unid'] },
        { id: 'PEFOCE', nome: 'Perícia Forense (PEFOCE)', prefixos: ['p_pefoce', 'pefoce'] }
    ],

    // Parâmetros de Simbologia Dependente da Escala de Visualização (Zoom)
    escalaSimbolos: {
        zoomBaixo: { maxZoom: 9, fator: 0.60, minSize: 15 },
        zoomMedio: { minZoom: 10, maxZoom: 12, fator: 0.85, minSize: 20 },
        zoomAlto: { minZoom: 13, fator: 1.15, minSize: 26 }
    },

    // Dicionário de Dados para formatação bonita no painel/popup/relatório
    dicionarioAtributos: {
        'risp': 'RISP', 'nome_risp': 'RISP', 'lim_risp': 'RISP',
        'ais': 'AIS', 'nome_ais': 'Área Integrada de Segurança (AIS)', 'lim_ais': 'AIS',
        'ciops_células': 'Célula CIOPS', 'ciops_clulas': 'Célula CIOPS', 'ciops_celulas': 'Célula CIOPS',
        'ciops_núcleos': 'Núcleo CIOPS', 'ciops_ncleos': 'Núcleo CIOPS', 'ciops_nucleos': 'Núcleo CIOPS',
        'crpm': 'CRPM', 'nome_crpm': 'Comando Regional PM', 'lim_crpm': 'CRPM',
        'nome_bpm': 'Batalhão PM', 'nome_cia_bpm': 'Companhia PM',
        'nome_crcbm': 'Comando Regional BM', 'nome_bbm': 'Batalhão BM', 'nome _cia_bbm': 'Companhia BM', 'nome_cia_bbm': 'Companhia BM',
        'nome_dep_regional_pcce': 'Departamento Regional PC', 'lim_dep_regional': 'Departamento Regional PC',
        'nome_del_seccional_pcce': 'Delegacia Seccional', 'nome_del_seccionall_pcce': 'Delegacia Seccional', 'lim_del_seccional': 'Delegacia Seccional',
        'nome_delegacias_unid_atendimento': 'Delegacia / Unidade PC',
        'nome_nucleo_pefoce': 'Núcleo Regional PEFOCE',
        'nm_unid': 'Nome da Unidade', 'endereco': 'Endereço',
        'pop_2025': 'População Estimada (2025)', 'area_km2': 'Área (km²)', 'area_km²': 'Área (km²)', 'area_km': 'Área (km²)'
    },

    // Campos a serem ignorados no popup/painel
    camposIgnorados: ['fid', 'id', 'ogc_fid'],

    // Dados Espaciais Raster: Programa Brasil M.A.I.S. (Polícia Federal) / Planet / Geo Serviços
    raster: {
        nomePadrao: 'Mosaicos Mensais Planet (Brasil M.A.I.S.)',
        apiKeyPadrao: '',
        chaveGeoServicoPadrao: '',
        getApiKey: function() {
            try {
                const stored = localStorage.getItem('PLANET_API_KEY');
                if (stored && typeof stored === 'string' && stored.trim().length >= 8) {
                    return stored.trim();
                }
            } catch (e) {
                console.warn('Erro ao acessar localStorage para chave Planet:', e);
            }
            return this.apiKeyPadrao;
        },
        setApiKey: function(key) {
            try {
                if (key && key.trim()) {
                    localStorage.setItem('PLANET_API_KEY', key.trim());
                }
            } catch (e) {
                console.warn('Erro ao salvar chave Planet no localStorage:', e);
            }
        },
        getGeoServicoKey: function() {
            try {
                const stored = localStorage.getItem('GEOSERVICO_API_KEY');
                if (stored && typeof stored === 'string' && stored.trim().length >= 8) {
                    return stored.trim();
                }
            } catch (e) {
                console.warn('Erro ao acessar localStorage para chave GeoServiço:', e);
            }
            return this.chaveGeoServicoPadrao;
        },
        setGeoServicoKey: function(key) {
            try {
                if (key && key.trim()) {
                    localStorage.setItem('GEOSERVICO_API_KEY', key.trim());
                }
            } catch (e) {
                console.warn('Erro ao salvar chave GeoServiço no localStorage:', e);
            }
        },
        templateUrl: 'https://tiles.planet.com/basemaps/v1/planet-tiles/{mosaic}/gmap/{z}/{x}/{y}.png?api_key={apiKey}',
        atribuicao: 'Imagens &copy; Planet Labs | Programa Brasil M.A.I.S. (MJSP / PF)',
        maxZoom: 20,
        maxNativeZoom: 15,
        mosaicoPadrao: 'planet_medres_normalized_analytic_2026-08_mosaic',

        // Catálogo de Mosaicos Mensais Analíticos Planet (Brasil M.A.I.S.)
        mosaicosMensais: [
            { id: 'planet_medres_normalized_analytic_2026-08_mosaic', label: 'Agosto / 2026 (Mais Recente)', ano: 2026, mes: '08' },
            { id: 'planet_medres_normalized_analytic_2026-07_mosaic', label: 'Julho / 2026', ano: 2026, mes: '07' },
            { id: 'planet_medres_normalized_analytic_2026-06_mosaic', label: 'Junho / 2026', ano: 2026, mes: '06' },
            { id: 'planet_medres_normalized_analytic_2026-05_mosaic', label: 'Maio / 2026', ano: 2026, mes: '05' },
            { id: 'planet_medres_normalized_analytic_2026-04_mosaic', label: 'Abril / 2026', ano: 2026, mes: '04' },
            { id: 'planet_medres_normalized_analytic_2026-03_mosaic', label: 'Março / 2026', ano: 2026, mes: '03' },
            { id: 'planet_medres_normalized_analytic_2026-02_mosaic', label: 'Fevereiro / 2026', ano: 2026, mes: '02' },
            { id: 'planet_medres_normalized_analytic_2026-01_mosaic', label: 'Janeiro / 2026', ano: 2026, mes: '01' },
            { id: 'planet_medres_normalized_analytic_2025-12_mosaic', label: 'Dezembro / 2025', ano: 2025, mes: '12' },
            { id: 'planet_medres_normalized_analytic_2025-11_mosaic', label: 'Novembro / 2025', ano: 2025, mes: '11' },
            { id: 'planet_medres_normalized_analytic_2025-10_mosaic', label: 'Outubro / 2025', ano: 2025, mes: '10' },
            { id: 'planet_medres_normalized_analytic_2025-09_mosaic', label: 'Setembro / 2025', ano: 2025, mes: '09' },
            { id: 'planet_medres_normalized_analytic_2025-08_mosaic', label: 'Agosto / 2025', ano: 2025, mes: '08' },
            { id: 'planet_medres_normalized_analytic_2025-07_mosaic', label: 'Julho / 2025', ano: 2025, mes: '07' },
            { id: 'planet_medres_normalized_analytic_2025-06_mosaic', label: 'Junho / 2025', ano: 2025, mes: '06' },
            { id: 'planet_medres_normalized_analytic_2025-05_mosaic', label: 'Maio / 2025', ano: 2025, mes: '05' },
            { id: 'planet_medres_normalized_analytic_2025-04_mosaic', label: 'Abril / 2025', ano: 2025, mes: '04' },
            { id: 'planet_medres_normalized_analytic_2025-03_mosaic', label: 'Março / 2025', ano: 2025, mes: '03' },
            { id: 'planet_medres_normalized_analytic_2025-02_mosaic', label: 'Fevereiro / 2025', ano: 2025, mes: '02' },
            { id: 'planet_medres_normalized_analytic_2025-01_mosaic', label: 'Janeiro / 2025', ano: 2025, mes: '01' },
            { id: 'planet_medres_normalized_analytic_2024-12_mosaic', label: 'Dezembro / 2024', ano: 2024, mes: '12' },
            { id: 'planet_medres_normalized_analytic_2024-11_mosaic', label: 'Novembro / 2024', ano: 2024, mes: '11' },
            { id: 'planet_medres_normalized_analytic_2024-10_mosaic', label: 'Outubro / 2024', ano: 2024, mes: '10' },
            { id: 'planet_medres_normalized_analytic_2024-09_mosaic', label: 'Setembro / 2024', ano: 2024, mes: '09' },
            { id: 'planet_medres_normalized_analytic_2024-08_mosaic', label: 'Agosto / 2024', ano: 2024, mes: '08' },
            { id: 'planet_medres_normalized_analytic_2024-07_mosaic', label: 'Julho / 2024', ano: 2024, mes: '07' },
            { id: 'planet_medres_normalized_analytic_2024-06_mosaic', label: 'Junho / 2024', ano: 2024, mes: '06' },
            { id: 'planet_medres_normalized_analytic_2024-05_mosaic', label: 'Maio / 2024', ano: 2024, mes: '05' },
            { id: 'planet_medres_normalized_analytic_2024-04_mosaic', label: 'Abril / 2024', ano: 2024, mes: '04' },
            { id: 'planet_medres_normalized_analytic_2024-03_mosaic', label: 'Março / 2024', ano: 2024, mes: '03' },
            { id: 'planet_medres_normalized_analytic_2024-02_mosaic', label: 'Fevereiro / 2024', ano: 2024, mes: '02' },
            { id: 'planet_medres_normalized_analytic_2024-01_mosaic', label: 'Janeiro / 2024', ano: 2024, mes: '01' }
        ]
    }
};

// Expor explicitamente no escopo global do navegador
if (typeof window !== 'undefined') {
    window.IDEConfig = IDEConfig;
}
