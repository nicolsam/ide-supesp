# IDE-SUPESP

WebGIS da SUPESP/DIESP para visualização de circunscrições e unidades de segurança pública, consulta de atributos, filtros territoriais, importação de dados, interoperabilidade OGC e produção de mapas para impressão.

Aplicação estática em HTML, CSS e JavaScript com Leaflet e Tailwind CSS. O npm fixa as dependências e o Vite gera a distribuição estática em `dist/`. O WebGIS serve os scripts, estilos, ícones e a fonte Inter localmente. As 21 camadas padrão acompanham a aplicação. Mapas-base, busca de endereços e serviços WMS/WFS ainda dependem de rede.

## Executar

Use Node.js 22.12+ (recomendado 24) com npm. Na raiz do repositório, instale as dependências do lockfile e inicie o Vite.

```sh
npm ci
npm run dev
```

Abra a URL exibida no terminal, normalmente [http://127.0.0.1:5173](http://127.0.0.1:5173). O comando `npm start` usa a porta 8080 quando disponível.

## Gerar a distribuição

```sh
npm run build
npm run preview
```

O preview local usa a porta 4173 por padrão. Publique somente o conteúdo de `dist/` na raiz do domínio. O código em `app/` depende do processamento do Vite. O servidor de produção só precisa servir arquivos estáticos.

As credenciais padrão encontradas no código recebido foram removidas. Para recursos Planet/geosserviços protegidos, use os campos já existentes na interface com uma credencial autorizada. Não coloque credenciais no Git.

## Validar com Docker

Os servidores usam AMD64. Na raiz do repositório, use Docker com Buildx para gerar a imagem Linux dessa arquitetura. A opção `--load` deixa a imagem no Docker local. Para executar a imagem em uma máquina ARM64, o Docker precisa de emulação AMD64. O Docker executa o build com npm e Vite em uma etapa separada. A imagem final contém Nginx e a distribuição estática, sem Node.js.

```sh
docker buildx build --platform linux/amd64 --load --build-arg APP_VERSION=0.1.0-local -t ide-supesp:0.1.0-local-amd64 .
docker image inspect --format '{{.Os}}/{{.Architecture}}' ide-supesp:0.1.0-local-amd64
docker run --platform linux/amd64 --rm --pull=never --read-only --tmpfs /tmp --cap-drop=ALL --security-opt=no-new-privileges -p 127.0.0.1:8080:8080 ide-supesp:0.1.0-local-amd64
```

Abra [http://127.0.0.1:8080](http://127.0.0.1:8080). Em outro terminal, com as dependências instaladas, rode `npm run build` e `npm run test:docker` para comparar o contêiner com a distribuição local. Encerre o contêiner com Ctrl+C. Esses comandos não enviam a imagem ao registry.

Para uma entrega, [gere a imagem a partir do commit revisado](docs/operacao.md#build-de-entrega). No Portainer, `IDE_SUPESP_IMAGE` recebe a referência completa com a tag `vX.Y.Z` em produção ou `dev-X.Y.Z` em desenvolvimento. Consulte os [exemplos por ambiente](docs/operacao.md#imagem-por-ambiente).

## Estrutura

```text
app/
  index.html             interface e ordem de carregamento
  styles/                estilos próprios, Inter e diretivas do Tailwind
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
  js/webgis.js           composição das classes e recursos
  js/bootstrap.js        inicialização de window.app
dist/                    distribuição gerada e ignorada pelo Git
vite.config.js           build, PostCSS e cópia de arquivos estáticos
tailwind.config.cjs      tema e fontes de classes CSS
docs/                    base técnica e evidências
scripts/                 manutenção dos dados
tests/                   regressão estrutural e de navegador
```

## Validar

```sh
npm ci
npm test
python3 scripts/build_data.py --check
npm run test:browser
```

O teste de navegador usa Microsoft Edge instalado. Para outro ambiente, instale Chromium com `npx playwright install chromium` e configure `BROWSER_CHANNEL=chromium`. A verificação das camadas requer Python 3.10+. Consulte [Testes](docs/testes.md).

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
