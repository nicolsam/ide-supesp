# IDE-SUPESP

WebGIS da SUPESP/DIESP para visualização de circunscrições e unidades de segurança pública, consulta de atributos, filtros territoriais, importação de dados, interoperabilidade OGC e produção de mapas para impressão.

Aplicação estática em HTML, CSS e JavaScript, com Tailwind via CDN e Leaflet. Esta organização preserva as telas, a simbologia, as 21 camadas padrão locais e a ferramenta existente de inclusão de camadas WFS/WMS. Não há backend, banco de dados ou login próprio neste repositório.

## Executar

Requisitos: Python 3.10+ no PATH. Para testes e gerenciamento de dependências de desenvolvimento, Node.js 22+ e npm. A execução não requer instalação npm nem compilação.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory app
```

Abra [http://127.0.0.1:8080](http://127.0.0.1:8080). O servidor deve ter `app/` como raiz. Bibliotecas CDN, fontes, mapas-base e geosserviços precisam de acesso à rede. Abrir o HTML por `file://` não é o procedimento suportado para validação.

As credenciais padrão encontradas no código recebido foram removidas. Para recursos Planet/geosserviços protegidos, use os campos já existentes na interface com uma credencial autorizada. Não coloque credenciais no Git.

## Validar com Docker

Os servidores usam AMD64. Na raiz do repositório, use Docker com Buildx para gerar a imagem Linux dessa arquitetura. A opção `--load` deixa a imagem no Docker local. Para executar a imagem em uma máquina ARM64, o Docker precisa de emulação AMD64. A imagem inclui o Nginx e os arquivos da aplicação.

```sh
docker buildx build --platform linux/amd64 --load --build-arg APP_VERSION=0.1.0-local -t ide-supesp:0.1.0-local-amd64 .
docker image inspect --format '{{.Os}}/{{.Architecture}}' ide-supesp:0.1.0-local-amd64
docker run --platform linux/amd64 --rm --pull=never --read-only --tmpfs /tmp --cap-drop=ALL --security-opt=no-new-privileges -p 127.0.0.1:8080:8080 ide-supesp:0.1.0-local-amd64
```

Abra [http://127.0.0.1:8080](http://127.0.0.1:8080). Em outro terminal, rode `node tests/docker.cjs` com Node.js 22+ e Git. Encerre o contêiner com Ctrl+C. Esses comandos não enviam a imagem ao registry.

Para uma entrega, [gere a imagem a partir do commit revisado](docs/operacao.md#build-de-entrega). No Portainer, `IDE_SUPESP_IMAGE` recebe a referência completa com a tag `vX.Y.Z` em produção ou `dev-X.Y.Z` em desenvolvimento. Consulte os [exemplos por ambiente](docs/operacao.md#imagem-por-ambiente).

## Estrutura

```text
app/
  index.html             interface e ordem de carregamento
  styles/                CSS extraído sem alteração das regras
  assets/images/         imagens utilizadas pela aplicação
  vendor/                bibliotecas locais existentes
  data/standard/         fontes GeoJSON das 21 camadas padrão
  data/generated/        pacote derivado usado no carregamento inicial
  js/config/             catálogo, configuração visual e serviços
  js/core/               composição dos módulos
  js/data/               acesso às fontes locais
  js/map/                Leaflet, mapas-base e tiles autenticados
  js/layers/             camadas, filtros, OGC, exportações e raster
  js/ui/                 controles, painéis, modais e impressão
  js/bootstrap.js        inicialização de window.app
docs/                    base técnica e evidências
scripts/                 manutenção dos dados
tests/                   regressão estrutural e de navegador
```

## Validar

```sh
npm test
python scripts/build_data.py --check
npm ci
npm run test:browser
```

O teste de navegador usa Microsoft Edge instalado. Para outro ambiente, instale Chromium com `npx playwright install chromium` e configure `BROWSER_CHANNEL=chromium`. Não há dependências npm de produção. Consulte [Testes](docs/testes.md).

## Documentação

- [Arquitetura e interfaces](docs/arquitetura.md)
- [Dados e atualização das camadas](docs/dados.md) e [catálogo](docs/catalogo-camadas.md)
- [Dependências e licenças](docs/dependencias.md)
- [Operação e manutenção](docs/operacao.md)
- [Segurança e privacidade](docs/seguranca.md)
- [Correspondência com o formulário de política de software](docs/matriz-formulario.md)
- [Limitações e decisões pendentes](docs/limitacoes.md)
- [Inventário do material recebido](docs/inventario-origem.json)
- [Contribuição](CONTRIBUTING.md) e [histórico](CHANGELOG.md)

Repositório: [nicolsam/ide-supesp](https://github.com/nicolsam/ide-supesp). A aplicação substitui a stack anteriormente contida neste repositório, preservando seu histórico Git. A licença do código institucional e os direitos de distribuição dos dados/imagens aguardam definição do titular; a ausência de licença não concede autorização de redistribuição. Esta documentação descreve implementação e evidências técnicas, sem declarar homologação institucional.
