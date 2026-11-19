# Validação da refatoração

Execução em 19/11/2026, Windows, Edge headless e Playwright 1.62.1.

- Nove grupos de verificações estruturais/comportamentais aprovados por `npm test`.
- As 21 fontes padrão equivalem integralmente ao pacote embutido após o arredondamento original (`python scripts/build_data.py --check`).
- HTML normalizado e regras CSS comparados com o original: apresentação preservada; somente extração e caminhos foram normalizados.
- Bibliotecas locais e 20 GeoJSON preservados byte a byte; reconciliação CIOPS descrita em dados.md.
- Original e refatorado carregaram as mesmas 21 camadas, contagens, visibilidades, controles, centro e zoom.
- Cinco pares de capturas PNG idênticos byte a byte: inicial, painel recolhido, metadados, impressão e janela estreita (390 × 844). Desktop: 1440 × 900.
- Seleção/limpeza, filtro RISP SUL, downloads GeoJSON/CSV/KML/SHP, importação GeoJSON, GetCapabilities/WFS controlados, WMS, controles de overlay raster, modo de impressão e restauração de visibilidade aprovados em ambas as versões.
- Nenhuma exceção JavaScript não tratada, diálogo de erro ou resposta HTTP local com erro nos dois fluxos testados.
- Credenciais conhecidas do material original não encontradas nos arquivos novos; campos padrão vazios. Não equivale a auditoria completa de segurança.
- Reprodução em clone limpo do commit `067c59d`: `npm ci`, `npm test`, verificação de dados e teste de navegador com baseline aprovados. As cinco comparações visuais também foram idênticas nesse clone, sem dependência de arquivos não versionados da aplicação.
- Revisão dos 87 arquivos versionados: sem `.env`, chaves privadas, `node_modules` ou resultados temporários; links locais da documentação resolvidos. Históricos anteriores do remoto continuam ancestrais da entrega.

Hashes das capturas e do RAR de origem: `evidencias-validacao.json`. Capturas, downloads e relatório detalhado ficam em `test-results/` (não versionados). Os scripts reproduzem a validação; a comparação exige servir separadamente a versão original.

As diferenças iniciais de capturas de impressão/mapa foram eliminadas aguardando animações e carregamento de tiles; não houve alteração visual para ajustar os resultados. A homologação com amostras reais de todos os formatos e serviços autenticados permanece pendente conforme testes.md.
