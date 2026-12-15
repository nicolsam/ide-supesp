# Testes e evidências

## Executar

Na raiz do repositório:

```sh
npm ci
npm test
python3 scripts/build_data.py --check
npm run test:browser
```

O comando `npm test` compila a aplicação e verifica a distribuição, os módulos e as interfaces preservadas. O teste de navegador recompila `dist/`, inicia o preview do Vite em porta livre e o encerra ao terminar. Por padrão, usa Playwright com Edge instalado, simula as consultas OGC e bloqueia requisições HTTPS externas. A suíte verifica se scripts, folhas de estilo e fontes vêm da origem local.

Para Chromium instalado pelo Playwright, executar `npx playwright install chromium` e definir `BROWSER_CHANNEL=chromium`. A variável é de ambiente, sem edição do código.

## Validação da imagem Docker

Com o [contêiner local](../README.md#validar-com-docker) em execução, rode `npm run build` e `npm run test:docker` na raiz do repositório. Para outra porta, use por exemplo `npm run test:docker -- 8081`. O teste compara as respostas HTTP com todos os arquivos compilados em `dist/`, inclusive os GeoJSON com acentos no nome. Também verifica o conteúdo de `/healthz`, a compressão do pacote, a resposta 304 à revalidação com ETag, o tipo dos GeoJSON e respostas 404.

Para comparar a imagem com o preview do Vite usando Chromium em um shell POSIX, execute o comando abaixo após instalar as dependências do teste de navegador. Nesse uso, `original` identifica o contêiner e `refactored` identifica o servidor de teste local.

```sh
BROWSER_CHANNEL=chromium BASELINE_URL=http://127.0.0.1:8080/ npm run test:browser
```

## Comparação com o original

Opcionalmente servir a aplicação original em outra porta e definir `BASELINE_URL` para seu endereço. Exemplo PowerShell:

```powershell
$env:BASELINE_URL = 'http://127.0.0.1:8765/'
npm run test:browser
```

A referência pode ser uma versão anterior em execução ou a aplicação original do RAR preservado. Ao comparar, o teste permite as requisições externas do original e dos mapas-base. A suíte usa contextos de navegador separados, mesma resolução, mesmos estados, fontes carregadas e cache compartilhado das respostas externas. Gera capturas de tela inicial, painel recolhido, metadados, impressão e janela estreita. Arquivos em `test-results/` são locais e ignorados pelo Git.

`browser-report.json` registra resultados e igualdade binária dos PNGs quando há baseline. Igualdade binária é uma evidência forte de equivalência; quando os bytes diferirem, comparar pixels e inspecionar imagens antes de concluir. O teste não declara aprovação visual automaticamente a partir de diferenças toleradas.

## Cobertura

| Verificação | Método |
|---|---|
| Compilação e inicialização | Build Vite, importação dos módulos no Node e carregamento no Chromium ou Edge |
| API pública | Inventário dos métodos originais comparado aos protótipos compostos |
| Referências locais e catálogo | Existência de recursos, 21 IDs únicos, GeoJSON e contagens |
| Dados fonte × pacote | Comparação integral após o arredondamento original |
| Credenciais padrão removidas | Valores vazios e padrões de chave nos scripts |
| Carregamento local | Dados embutidos, fallback e erro HTTP controlados |
| WFS | Resposta controlada, parâmetros e fallback WMS original |
| Interface e camadas | Navegador real, contagens, estados, controles e capturas |
| Seleção e filtro territorial | Clique de feição, callback, limpeza e RISP SUL em camada ativa |
| Exportações | Downloads GeoJSON, CSV, KML e SHP ZIP não vazios |
| Importação | GeoJSON, KML e Shapefile ZIP sintéticos via FileReader |
| OGC no navegador | GetCapabilities/WFS simulados e criação de WMS |
| Raster | Overlay de imagem com limites, opacidade, visibilidade e remoção |
| Impressão | Entrada/saída do modo e captura da apresentação |
| Preferências | Desativar camada, recarregar e verificar persistência |

O teste de exportação não substitui validação cartográfica em SIG externo. Serviços OGC controlados não demonstram disponibilidade ou autorização em servidores reais. Importação de amostras reais de GeoPackage/ZIP/KML e GeoTIFF, imagens rotacionadas e geosserviços autenticados exigem amostras e credenciais aprovadas para homologação completa. O teste não imprime em impressora física nem realiza auditoria de segurança.

Os resultados efetivamente obtidos nesta entrega estão em `validacao.md`; não confundir cobertura implementada com teste executado.
