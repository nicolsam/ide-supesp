# Arquitetura e interfaces

## Contexto

Aplicação de página única estática. O navegador executa visualização, filtros, transformação de formatos e exportações. O servidor de hospedagem entrega arquivos; não há API própria, persistência de uploads no servidor ou banco relacional. Os GeoJSON e o pacote JavaScript são parte da distribuição.

```mermaid
flowchart LR
  Usuario[Usuário] --> UI[UIController: painéis e ferramentas]
  UI --> LM[LayerManager: camadas e estado]
  LM --> MC[MapCore / Leaflet]
  LM --> Fonte[LocalLayerSource]
  Fonte --> Bundle[Pacote de dados embutidos]
  Fonte --> GeoJSON[GeoJSON local de fallback]
  LM --> OGC[WFS / WMS externos]
  LM --> Arquivos[Arquivos escolhidos no navegador]
  MC --> Base[Mapas-base Esri e busca Nominatim]
  LM --> Raster[Raster local / Planet / geosserviços]
  UI --> Saidas[Downloads e impressão]
```

## Inicialização e organização

O Vite compila `app/index.html` e os módulos ES em `dist/`. O [arquivo de configuração](../vite.config.js) preserva as URLs dos GeoJSON, das imagens de impressão e dos scripts clássicos. Leaflet é carregado antes dos plugins que estendem `window.L`. Os arquivos de `app/vendor/` continuam locais. O pacote `camadas-data.js` permanece separado do JavaScript compilado.

O módulo `js/webgis.js` registra as extensões com `composeFeatures` antes da inicialização. Ao importar um KML ou ZIP, o navegador carrega sob demanda o módulo local de toGeoJSON ou shpjs. O Tailwind lê o HTML e os módulos em `app/js/` durante o build. Ao criar uma classe dinâmica, inclua o nome completo no código para que o Tailwind a detecte.

`bootstrap.js` cria `window.app`, aguarda `DOMContentLoaded`, instancia `MapCore`, `LayerManager` e `UIController` e aguarda `initLayers()`. O controlador renderiza menus antes da conclusão assíncrona das camadas. As camadas carregam em paralelo por `Promise.allSettled`; restauração de visibilidade e escala ocorrem depois.

`LayerManager` mantém instâncias, seleção, clusters e ciclo de carregamento. Seus módulos separam importação, OGC, atributos/popups, seleção/filtros, exportação, impressão, Planet e raster. `UIController` mantém estado e conexão inicial dos eventos; seus módulos separam filtros, painéis, interoperabilidade, Planet, serviços raster, arquivos raster e impressão.

`composeFeatures` copia descritores de métodos de classes de recursos para o protótipo da classe principal, antes de qualquer instância. Preserva métodos não enumeráveis, `this` e assinaturas públicas; rejeita métodos duplicados. Recursos compartilham o estado original deliberadamente. Não são classes destinadas à instanciação isolada nem há injeção de framework.

## Contratos preservados

| Interface | Responsabilidade |
|---|---|
| `window.app.mapCore` | Instância do mapa, mapas-base, busca e visualização persistida |
| `window.app.layerManager` | Camadas, seleção, filtros, importação/exportação e raster |
| `window.app.uiController` | Eventos HTML existentes, painéis, modais e impressão |
| `IDEConfig` / `window.IDEConfig` | Configuração visual, catálogo e parâmetros de serviços |
| `IDELayers` | Catálogo extraído: `poligonos` e `pontos`, com IDs estáveis |
| `LocalLayerSource.load(config)` | Promise com dados embutidos por `config.id`; na ausência, fetch do GeoJSON por `config.arquivo` |
| `LocalLayerSource.url(config)` | Caminho relativo `data/standard/<arquivo>` para carregamento e download |
| `window.IDE_CAMADAS_DATA` | Objeto gerado, indexado pelo ID do catálogo |

Não foi adicionada API HTTP pública. O inventário completo de métodos originais está em `tests/public-api.json` e é validado pela suíte estrutural.

## Fluxos principais

1. **Consulta:** escolher camada → Leaflet renderiza → clicar na feição → seleção e atributos → limpar seleção.
2. **Filtro:** selecionar RISP/AIS/força/termo → filtrar camadas ativas → ajustar extensão → limpar filtro restaura a apresentação.
3. **Importação:** escolher arquivo → FileReader e biblioteca de formato → GeoJSON/overlay em memória → camada externa; não há upload institucional persistente.
4. **WFS:** normalizar URL → GetFeature 1.1.0 → tentativa 1.0.0 em erro HTTP → em falha, fallback WMS já existente. Não há paginação.
5. **Raster:** interpretar GeoTIFF ou imagem/World File/limites → overlay georreferenciado → opacidade/visibilidade/remoção.
6. **Saída:** camada em memória → Blob/download em GeoJSON, CSV, KML ou SHP ZIP; impressão usa DOM e a impressão do navegador.

## Modelo de dados conceitual

```mermaid
erDiagram
  CONFIG_CAMADA ||--o{ FEICAO : descreve
  CONFIG_CAMADA ||--o| INSTANCIA_LEAFLET : renderiza
  FEICAO ||--o| SELECAO : participa
  SERVICO_EXTERNO ||--o{ CONFIG_CAMADA : fornece
```

O diagrama representa objetos em memória, não tabelas de banco. A configuração inclui ID, nome, arquivo/origem, simbologia e hierarquia. Feições contêm geometria e propriedades variáveis por dataset; seleção guarda referência à camada e atributos. Rasters usam registro separado com bounds, opacidade e visibilidade. Consulte o catálogo de atributos em `catalogo-camadas.md`.
