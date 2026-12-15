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

## Validação local da imagem Docker em 14/12/2026

- Imagem `ide-supesp:0.1.0-local` em Linux ARM64 com Nginx 1.30.9. O contêiner executou com UID 101, sistema de arquivos somente leitura e `/tmp` em memória. O Nginx aprovou a configuração e o Docker indicou estado `healthy`.
- Os nove grupos de `npm test` e a equivalência das 21 camadas passaram. O [teste HTTP](../tests/docker.cjs) confirmou o conteúdo dos 63 arquivos versionados de `app/`, o tipo dos GeoJSON, a revalidação do pacote, a compressão e os retornos 404. O pacote de 30.284.281 bytes foi transferido em 10.064.852 bytes com gzip.
- O Playwright com Chromium comparou a imagem ao servidor de desenvolvimento. Os dois carregaram as 21 camadas sem erro local ou exceção JavaScript e produziram cinco pares de capturas idênticas. Os serviços OGC dessa suíte são simulados.
- `docker compose config` validou a composição do exemplo. O ensaio não incluiu envio ao registry, implantação no Portainer, proxy institucional ou acesso aos serviços reais do GeoServer.

### Imagem para os servidores AMD64

O Buildx gerou `ide-supesp:0.1.0-local-amd64` com `--platform linux/amd64 --load`. O Docker confirmou a plataforma e executou a imagem por emulação QEMU no host ARM64. O Nginx validou a configuração, o contêiner atingiu o estado `healthy` e o teste HTTP conferiu os 63 arquivos. No Chromium, as 21 camadas carregaram e os cinco pares de capturas ficaram idênticos aos do servidor de desenvolvimento. O Compose confirmou `platform: linux/amd64`. A execução nativa nos servidores da infraestrutura permanece pendente.

## Revisão do fluxo em 15/12/2026

- Os nove grupos de testes e a equivalência das 21 camadas passaram novamente. O Docker confirmou a identificação do WebGIS nos metadados da imagem AMD64.
- A stack iniciou com Docker Compose e a imagem local sob emulação. Um proxy Nginx temporário acessou `ide-supesp:8080` pela rede Docker do ensaio. Somente o proxy publicou porta no host, limitada a `127.0.0.1`. O serviço ficou saudável, com UID 101, sistema de arquivos somente leitura, todas as capacidades Linux removidas e `no-new-privileges` ativo.
- A raiz publicada continha exatamente os 63 arquivos versionados. Os testes HTTP pelo proxy confirmaram o conteúdo, gzip, 304 na revalidação, GeoJSON e 404. O Chromium carregou as 21 camadas sem erros locais e os cinco pares de capturas coincidiram.
- Em uma cópia temporária do projeto, o [build de entrega](operacao.md#build-de-entrega) registrou a versão e a revisão de teste e excluiu um GeoJSON fictício fora do Git. As referências de desenvolvimento e produção foram verificadas com `docker compose config`.
- Permanecem pendentes a execução nativa AMD64 e os testes do registry privado, Portainer, DNS, HTTPS e serviços geográficos institucionais. O proxy do ensaio usou HTTP local.

## Migração para npm e Vite em 15/12/2026

- O build com Vite 8.4.4 passou nos nove grupos de testes. O verificador de dados confirmou a equivalência das 21 camadas. Os arquivos originais em `app/data/`, `app/vendor/` e `app/assets/` foram preservados.
- O servidor de desenvolvimento e o preview carregaram o WebGIS no Chromium. Com HTTPS externo bloqueado, a suíte passou nas verificações de camadas, filtros, exportação, impressão, preferências e importação de GeoJSON, KML e Shapefile ZIP sintéticos.
- Na comparação com a imagem anterior, o Playwright confirmou os mesmos controles, estados e contagens. Com a minificação do CSS desativada para preservar as transparências, as capturas de impressão e celular ficaram idênticas. A comparação por pixel detectou diferenças de cor em um pixel na tela inicial, um no painel recolhido e três nos metadados.
- A imagem Linux AMD64 emulada executou o Nginx sem Node.js, npm ou `node_modules`. Os 51 arquivos de `dist/` coincidiram com a distribuição servida por HTTP. A página na porta 8080 carregou as 21 camadas, Leaflet, Inter e os estilos com todas as requisições externas bloqueadas. Esse teste cobre os recursos locais. Os mapas-base e geosserviços reais ainda dependem de rede.
