// Catálogo institucional: IDs e simbologia preservados.
export const IDELayers = {
        poligonos: [
            // SSPDS / Território: RISP (Superior: mais espesso e escuro) vs AIS (Subordinado: mais fino e claro)
            { id: 'risp', nome: 'Regiões Integradas de Segurança Pública (RISP)', arquivo: 'Supesp_Poligono_RISP_2026.geojson', cor: '#9a3412', fillColor: '#ea580c', weight: 4.5, fillOpacity: 0.15, icone: 'risp', nivel: 'comando' },
            { id: 'ais', nome: 'Áreas Integradas de Segurança Pública (AIS)', arquivo: 'Supesp_Poligono_AIS_2026.geojson', cor: '#f97316', fillColor: '#fb923c', weight: 2.0, fillOpacity: 0.08, icone: 'ais', nivel: 'operacional' },

            // CIOPS: Células (Superior) vs Núcleos (Subordinado)
            { id: 'ciops_celulas', nome: 'CIOPS - Células', arquivo: 'Supesp_Poligono_Células_CIOPS_2026.geojson', cor: '#0891b2', fillColor: '#06b6d4', weight: 3.8, fillOpacity: 0.16, icone: 'ciops', nivel: 'comando' },
            { id: 'ciops_nucleos', nome: 'CIOPS - Núcleos', arquivo: 'Supesp_Poligono_Núcleos_CIOPS_2026.geojson', cor: '#06b6d4', fillColor: '#22d3ee', weight: 2.2, fillOpacity: 0.10, icone: 'ciops', nivel: 'operacional' },

            // Polícia Militar: CRPM -> BPM (Superior: mais espesso e escuro) -> CIA BPM (Subordinado: mais fino e claro)
            { id: 'crpm', nome: 'Polícia Militar - Comando Regional (CRPM)', arquivo: 'Supesp_Poligono_CRPM_2026.geojson', cor: '#052e16', fillColor: '#14532d', weight: 4.5, fillOpacity: 0.18, icone: 'pm', nivel: 'regional' },
            { id: 'bpm', nome: 'Polícia Militar - Batalhões (BPM)', arquivo: 'Supesp_Poligono_BPM_2026.geojson', cor: '#15803d', fillColor: '#16a34a', weight: 3.2, fillOpacity: 0.14, icone: 'pm', nivel: 'comando' },
            { id: 'cia_bpm', nome: 'Polícia Militar - Companhias (CIA BPM)', arquivo: 'Supesp_Poligono_CIA_BPM_2026_2.geojson', cor: '#4ade80', fillColor: '#86efac', weight: 1.8, fillOpacity: 0.08, icone: 'pm', nivel: 'operacional' },

            // Corpo de Bombeiros: CRCBM -> BBM (Superior: mais espesso e escuro) -> CIA BBM (Subordinado: mais fino e claro)
            { id: 'crcbm', nome: 'Corpo de Bombeiros Militar - Comando Regional', arquivo: 'Supesp_Poligono_CRCBM_2026.geojson', cor: '#450a0a', fillColor: '#7f1d1d', weight: 4.5, fillOpacity: 0.18, icone: 'cbm', nivel: 'regional' },
            { id: 'bbm', nome: 'Corpo de Bombeiros Militar - Batalhões (BBM)', arquivo: 'Supesp_Poligono_BBM_2026.geojson', cor: '#b91c1c', fillColor: '#dc2626', weight: 3.2, fillOpacity: 0.14, icone: 'cbm', nivel: 'comando' },
            { id: 'cia_bbm', nome: 'Corpo de Bombeiros Militar - Companhias (CIA BBM)', arquivo: 'Supesp_Poligono_CIA_BBM_2026.geojson', cor: '#f87171', fillColor: '#fca5a5', weight: 1.8, fillOpacity: 0.08, icone: 'cbm', nivel: 'operacional' },

            // Polícia Civil: DEP REG -> SECCIONAL (Superior: mais espesso e escuro) -> DELEGACIAS / UNID (Subordinado: mais fino e claro)
            { id: 'dep_pcce', nome: 'Polícia Civil - Departamento Regional', arquivo: 'Supesp_Poligono_DEP_REG_PCCE_2026.geojson', cor: '#020617', fillColor: '#0f172a', weight: 4.5, fillOpacity: 0.22, icone: 'pc', nivel: 'regional' },
            { id: 'del_seccional', nome: 'Polícia Civil - Delegacias Seccionais', arquivo: 'Supesp_Poligono_DEL_SECCIONAL_PCCE_2026.geojson', cor: '#1e293b', fillColor: '#334155', weight: 3.2, fillOpacity: 0.16, icone: 'pc', nivel: 'comando' },
            { id: 'del_atendimento', nome: 'Polícia Civil - Delegacias de Polícia Civil', arquivo: 'Supesp_Poligono_DELEGACIAS_UNID_ATENDIMENTO_PCCE_2026.geojson', cor: '#64748b', fillColor: '#94a3b8', weight: 1.8, fillOpacity: 0.08, icone: 'pc', nivel: 'operacional' },

            // PEFOCE
            { id: 'pefoce_poli', nome: 'Pefoce - Coordenadorias Regionais', arquivo: 'Supesp_Poligono_PEFOCE_2026.geojson', cor: '#1d4ed8', fillColor: '#3b82f6', weight: 3.0, fillOpacity: 0.15, icone: 'pefoce', nivel: 'regional' }
        ],
        pontos: [
            // Pontos com dimensões escalonadas: Batalhões/Seccionais = 34px (Superior) vs Companhias/Delegacias = 22px (Subordinado)
            { id: 'p_bpm', nome: 'Polícia Militar - Batalhões', arquivo: 'Supesp_Pontos_BPM_2026.geojson', cor: '#15803d', icone: 'pm', tamanho: 34, nivel: 'comando', borda: '#ffffff', pesoBorda: 2.5 },
            { id: 'p_cia_bpm', nome: 'Polícia Militar - Companhias', arquivo: 'Supesp_Pontos_CIA_BPM_2026.geojson', cor: '#22c55e', icone: 'pm', tamanho: 22, nivel: 'operacional', borda: '#ffffff', pesoBorda: 1.5 },
            { id: 'p_bbm', nome: 'Corpo de Bombeiros - Batalhões', arquivo: 'Supesp_Pontos_BBM_2026.geojson', cor: '#b91c1c', icone: 'cbm', tamanho: 34, nivel: 'comando', borda: '#ffffff', pesoBorda: 2.5 },
            { id: 'p_cia_bbm', nome: 'Corpo de Bombeiros - Companhias', arquivo: 'Supesp_Pontos_CIA_BBM_2026.geojson', cor: '#ef4444', icone: 'cbm', tamanho: 22, nivel: 'operacional', borda: '#ffffff', pesoBorda: 1.5 },
            { id: 'p_del_sec', nome: 'Polícia Civil - Seccionais', arquivo: 'Supesp_Pontos_DEL_SECCIONAL_PCCE_2026.geojson', cor: '#0f172a', icone: 'pc', tamanho: 34, nivel: 'comando', borda: '#ffffff', pesoBorda: 2.5 },
            { id: 'p_del_unid', nome: 'Polícia Civil - Unidades', arquivo: 'Supesp_Pontos_DELEGACIAS_UNID_ATENDIMENTO_PCCE_2026.geojson', cor: '#475569', icone: 'pc', tamanho: 22, nivel: 'operacional', borda: '#ffffff', pesoBorda: 1.5 },
            { id: 'p_pefoce', nome: 'Núcleo PEFOCE Supesp 2026', arquivo: 'Supesp_Pontos_Núcleo_PEFOCE_2026.geojson', cor: '#1d4ed8', icone: 'pefoce', tamanho: 28, nivel: 'regional', borda: '#ffffff', pesoBorda: 2.0 }
        ]
    };
