# Catálogo das camadas padrão

Fonte: `app/data/standard/`. IDs e nomes preservados do original.

| ID | Nome | Arquivo | Feições | Geometrias | Atributos encontrados |
|---|---|---|---:|---|---|
| risp | Regiões Integradas de Segurança Pública (RISP) | Supesp_Poligono_RISP_2026.geojson | 8 | MultiPolygon | area_km2, fid, nome_risp, pop_2025 |
| ais | Áreas Integradas de Segurança Pública (AIS) | Supesp_Poligono_AIS_2026.geojson | 34 | MultiPolygon | area_km2, fid, nome_ais, nome_risp, pop_2025 |
| ciops_celulas | CIOPS - Células | Supesp_Poligono_Células_CIOPS_2026.geojson | 5 | MultiPolygon | CIOPS_Células, RISP, fid |
| ciops_nucleos | CIOPS - Núcleos | Supesp_Poligono_Núcleos_CIOPS_2026.geojson | 18 | MultiPolygon | AIS_2026, CIOPS_Células, CIOPS_NÚCLEOS, RISP, auxiliary_storage_labeling_positionx, auxiliary_storage_labeling_positiony, fid |
| crpm | Polícia Militar - Comando Regional (CRPM) | Supesp_Poligono_CRPM_2026.geojson | 8 | MultiPolygon | area_km2, fid, nome_crpm, nome_risp, pop_2025 |
| bpm | Polícia Militar - Batalhões (BPM) | Supesp_Poligono_BPM_2026.geojson | 34 | MultiPolygon | area_km2, fid, nome_ais, nome_bpm, nome_crpm, nome_risp, pop_2025 |
| cia_bpm | Polícia Militar - Companhias (CIA BPM) | Supesp_Poligono_CIA_BPM_2026_2.geojson | 83 | MultiPolygon | fid, nome_ais, nome_bpm, nome_cia_bpm, nome_crpm, nome_risp |
| crcbm | Corpo de Bombeiros Militar - Comando Regional | Supesp_Poligono_CRCBM_2026.geojson | 2 | MultiPolygon | area_km2, fid, nome_crcbm, pop_2025 |
| bbm | Corpo de Bombeiros Militar - Batalhões (BBM) | Supesp_Poligono_BBM_2026.geojson | 6 | MultiPolygon | area_km2, fid, nome_bbm, nome_crcbm, pop_2025 |
| cia_bbm | Corpo de Bombeiros Militar - Companhias (CIA BBM) | Supesp_Poligono_CIA_BBM_2026.geojson | 28 | MultiPolygon | area_km2, fid, nome _cia_bbm, nome_bbm, nome_crcbm, pop_2025 |
| dep_pcce | Polícia Civil - Departamento Regional | Supesp_Poligono_DEP_REG_PCCE_2026.geojson | 4 | MultiPolygon | area_km2, fid, nome_dep_regional_pcce, pop_2025 |
| del_seccional | Polícia Civil - Delegacias Seccionais | Supesp_Poligono_DEL_SECCIONAL_PCCE_2026.geojson | 20 | MultiPolygon | area_km2, fid, nome_del_seccional_pcce, nome_dep_regional_pcce, nome_risp, pop_2025 |
| del_atendimento | Polícia Civil - Delegacias de Polícia Civil | Supesp_Poligono_DELEGACIAS_UNID_ATENDIMENTO_PCCE_2026.geojson | 140 | MultiPolygon | area_km2, fid, nome_del_seccional_pcce, nome_delegacias_unid_atendimento, nome_dep_regional_pcce, nome_risp, pop_2025 |
| pefoce_poli | Pefoce - Coordenadorias Regionais | Supesp_Poligono_PEFOCE_2026.geojson | 11 | MultiPolygon | area_km², fid, nome_nucleo_pefoce, pop_2025 |
| p_bpm | Polícia Militar - Batalhões | Supesp_Pontos_BPM_2026.geojson | 34 | Point | endereco, fid, lim_ais, lim_crpm, lim_risp, nm_unid |
| p_cia_bpm | Polícia Militar - Companhias | Supesp_Pontos_CIA_BPM_2026.geojson | 83 | Point | endereco, fid, lim_ais, lim_crpm, lim_risp, nm_unid |
| p_bbm | Corpo de Bombeiros - Batalhões | Supesp_Pontos_BBM_2026.geojson | 6 | Point | endereco, fid, lim_risp, nm_unid |
| p_cia_bbm | Corpo de Bombeiros - Companhias | Supesp_Pontos_CIA_BBM_2026.geojson | 36 | Point | endereco, fid, lim_risp, nm_unid |
| p_del_sec | Polícia Civil - Seccionais | Supesp_Pontos_DEL_SECCIONAL_PCCE_2026.geojson | 20 | Point | endereco, fid, lim_dep_regional, lim_risp, nm_unid |
| p_del_unid | Polícia Civil - Unidades | Supesp_Pontos_DELEGACIAS_UNID_ATENDIMENTO_PCCE_2026.geojson | 145 | Point | endereco, fid, lim_ais, lim_del_seccional, lim_dep_regional, lim_risp, nm_unid |
| p_pefoce | Núcleo PEFOCE Supesp 2026 | Supesp_Pontos_Núcleo_PEFOCE_2026.geojson | 11 | Point | endereco, fid, lim_risp, nm_unid |
