# Histórico de alterações

## Em desenvolvimento

- Build com Vite e npm, JavaScript em módulos ES e compilação do Tailwind. Leaflet, Inter, shpjs e toGeoJSON passam a ser servidos localmente.
- Build Docker em dois estágios com distribuição de `dist/` pelo Nginx. Testes de importação de KML e ZIP e validação de scripts, estilos e fontes locais.
- Empacotamento do WebGIS em imagem Docker com Nginx sem privilégios de root, compressão e verificação de saúde.
- Inclusão de teste HTTP e exemplo de stack para validação do fluxo GitLab Container Registry e Portainer.
- Identificação da versão e revisão do WebGIS na imagem e instruções para gerar a entrega a partir de um commit revisado.

## 0.1.0 — 2026-11-19

- Organização inicial do código recebido em `dados_webgis.rar`, em repositório próprio.
- Separação de estilos, inicialização, catálogo, fonte de dados e módulos funcionais, preservando interfaces e apresentação.
- Preservação das 21 camadas padrão, bibliotecas utilizadas e funcionalidades OGC/raster existentes.
- Remoção da primeira definição de `UIController.formatarLabel`, que era sobrescrita pela segunda na classe original. A última definição foi preservada.
- Exclusão do plugin side-by-side não carregado, imagens sem referências, relatórios, experimentos, arquivos temporários e configurações privadas do pacote distribuído.
- Retirada das duas credenciais padrão e do fallback literal Planet antes do primeiro commit. O fornecimento de credenciais permanece na interface existente.
- Reconciliação da fonte `ciops_nucleos` com os dados embutidos efetivamente usados pelo original; demais fontes preservadas. Ver detalhes em `docs/dados.md`.
- Inclusão de geração/verificação de dados, testes de regressão e documentação técnica preparatória para a política de software.
- Integração ao histórico de `nicolsam/ide-supesp`, substituindo a stack antiga por solicitação do responsável; commits anteriores preservados.
