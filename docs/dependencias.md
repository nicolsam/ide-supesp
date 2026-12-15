# Dependências e proveniência

O [package.json](../package.json) fixa versões exatas e o [package-lock.json](../package-lock.json) registra dependências transitivas e integridade dos pacotes npm. Use `npm ci`. Para atualizar, use `npm install --save-exact pacote@versão` ou acrescente `-D` para ferramentas de build. Revise as mudanças no lockfile e repita os testes.

| Dependência npm | Versão | Distribuição |
|---|---|---|
| Leaflet | 1.9.4 | JS clássico, CSS e ícones em `vendor/leaflet/` para compatibilidade com os plugins |
| @fontsource-variable/inter | 5.3.2 | Fonte Inter variável em WOFF2, subconjunto latino |
| shpjs | 6.2.0 | Módulo carregado ao importar Shapefile ZIP |
| @tmcw/togeojson | 7.1.4 | Módulo carregado ao importar KML |
| Tailwind CSS | 3.4.19 | Estilos gerados durante o build, com o tema institucional da série 3 |
| PostCSS e Autoprefixer | 8.5.35 e 10.7.1 | Processamento do CSS |
| Vite e vite-plugin-static-copy | 8.4.4 e 4.1.1 | Compilação, servidor de desenvolvimento, preview e cópia de arquivos |
| Playwright | 1.62.1 | Testes de navegador |

O Vite gera `dist/licenses/bundle.txt` para as dependências incorporadas aos módulos. Os avisos do Leaflet, da fonte Inter e do Tailwind acompanham a distribuição em `dist/licenses/`.

## Bibliotecas locais herdadas

Os arquivos de `app/vendor/` foram preservados. Os hashes em [dependencias-hashes.json](dependencias-hashes.json) identificam os bytes recebidos. A versão de proj4 usada internamente pelo shpjs é gerenciada pelo npm, separadamente da global usada nas ferramentas raster.

| Dependência | Versão identificada | Uso e licença verificável no material |
|---|---|---|
| leaflet.markercluster | Bundle local; versão não confirmada pelo cabeçalho | Agrupamento de pontos; preservar e recuperar aviso de licença |
| Leaflet.FeatureGroup.SubGroup | Cabeçalho `1.0.2+00bb0d4` | Subgrupos de clusters; cabeçalho declara BSD-2-Clause |
| GeoPackage | `geopackage.min.js`; versão não confirmada | Importação GeoPackage; cabeçalho referencia `.LICENSE.txt` ausente no RAR |
| shpwrite | Bundle local; versão não confirmada | Exportação Shapefile ZIP; licença/proveniência a recuperar |
| proj4 | Literal de versão `2.9.0` no bundle | Transformação de coordenadas; licença a confirmar com a distribuição |
| georaster | Bundle local; versão não confirmada | Leitura de GeoTIFF; licença/proveniência a recuperar |
| georaster-layer-for-leaflet | Bundle local; versão não confirmada | Visualização GeoTIFF; cabeçalho referencia `.LICENSE.txt` ausente |

Também são serviços externos: mapas-base Esri, busca Nominatim, tiles Planet e URLs WFS/WMS/raster fornecidas pelo usuário. Condições de uso, credenciais e disponibilidade desses serviços não são determinadas pela licença do código local.

## Servidor da imagem Docker

O [Dockerfile](../Dockerfile) fixa as imagens por versão e digest. O estágio de build usa Node 24.24.0 Alpine. A distribuição é servida pelo [Nginx sem privilégios de root](https://github.com/nginx/docker-nginx-unprivileged), variante Alpine Slim. A base fornece o usuário sem privilégios, a porta 8080 e o comando de inicialização. Ao atualizar a base, revise versão e digest juntos e repita os testes HTTP e de navegador.

## Pendências de distribuição

O projeto não recebeu uma licença institucional de código/dados/imagens. Não foi atribuída uma licença presumida. Antes de redistribuir, o responsável deve confirmar titularidade, autorização de uso, versões/proveniência dos bundles e reunir seus avisos completos de licença, incluindo dependências transitivas. Arquivos `.LICENSE.txt` referenciados por bundles não foram inventados nem substituídos por avisos genéricos.
