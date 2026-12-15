# Dependências e proveniência

Nenhuma biblioteca de produção foi atualizada nesta refatoração. As dependências abaixo foram identificadas no HTML e nos arquivos recebidos. Hashes dos arquivos locais estão em `dependencias-hashes.json`; são evidência dos bytes recebidos, não prova da origem upstream.

| Dependência | Distribuição / versão identificada | Uso / licença verificável no material |
|---|---|---|
| Leaflet | CDN `unpkg.com/leaflet@1.9.4` | Mapa; versão explícita na URL; revisar aviso upstream na publicação |
| Tailwind CSS | CDN `cdn.tailwindcss.com`, sem versão fixada | Utilitários CSS e configuração em runtime; licença não anexada no RAR |
| Google Fonts / Inter | CSS remoto | Tipografia; não há cópia local de licença |
| shpjs | CDN `shpjs@latest` | Importação Shapefile ZIP; versão variável |
| @tmcw/togeojson | CDN sem versão fixada | Conversão KML; versão variável |
| leaflet.markercluster | Bundle local; versão não confirmada pelo cabeçalho | Agrupamento de pontos; preservar e recuperar aviso de licença |
| Leaflet.FeatureGroup.SubGroup | Cabeçalho `1.0.2+00bb0d4` | Subgrupos de clusters; cabeçalho declara BSD-2-Clause |
| GeoPackage | `geopackage.min.js`; versão não confirmada | Importação GeoPackage; cabeçalho referencia `.LICENSE.txt` ausente no RAR |
| shpwrite | Bundle local; versão não confirmada | Exportação Shapefile ZIP; licença/proveniência a recuperar |
| proj4 | Literal de versão `2.9.0` no bundle | Transformação de coordenadas; licença a confirmar com a distribuição |
| georaster | Bundle local; versão não confirmada | Leitura de GeoTIFF; licença/proveniência a recuperar |
| georaster-layer-for-leaflet | Bundle local; versão não confirmada | Visualização GeoTIFF; cabeçalho referencia `.LICENSE.txt` ausente |
| Playwright | `1.62.1`, package-lock.json | Somente testes; instalação npm contém licença Apache-2.0 |

Também são serviços externos: mapas-base Esri, busca Nominatim, tiles Planet e URLs WFS/WMS/raster fornecidas pelo usuário. Condições de uso, credenciais e disponibilidade desses serviços não são determinadas pela licença do código local.

## Servidor da imagem Docker

O [Dockerfile](../Dockerfile) fixa a versão e o digest do índice multiplataforma do [Nginx sem privilégios de root](https://github.com/nginx/docker-nginx-unprivileged), variante Alpine Slim. A base fornece o usuário sem privilégios, a porta 8080 e o comando de inicialização. Ao atualizar a base, revise versão e digest juntos e repita os testes HTTP e de navegador.

## Pendências de distribuição

O projeto não recebeu uma licença institucional de código/dados/imagens. Não foi atribuída uma licença presumida. Antes de redistribuir, o responsável deve confirmar titularidade, autorização de uso, versões/proveniência dos bundles e reunir seus avisos completos de licença, incluindo dependências transitivas. Arquivos `.LICENSE.txt` referenciados por bundles não foram inventados nem substituídos por avisos genéricos.

URLs flutuantes foram mantidas para preservar a tecnologia atual, mas impedem garantir o mesmo conteúdo remoto entre datas diferentes. `package-lock.json` fixa somente as ferramentas npm de desenvolvimento; não fixa os scripts CDN de produção. Fixação das CDNs e atualizações de segurança devem ser homologadas em alteração própria.
