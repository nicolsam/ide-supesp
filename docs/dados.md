# Dados e atualização

## Fonte de manutenção

As 21 camadas do catálogo são mantidas em `app/data/standard/`. `app/js/config/layers.js` define os IDs, nomes de arquivo e simbologia. O pacote `app/data/generated/camadas-data.js` é derivado dessas fontes e carregado antes dos controladores.

`LocalLayerSource` preserva a prioridade original: dados embutidos primeiro; na ausência do ID, arquivo GeoJSON. Nomes de arquivos apresentados na interface e usados na exportação permanecem os mesmos. Somente o caminho de I/O mudou.

O gerador original possuía uma segunda lista manual de arquivos e arredondava todos os números de ponto flutuante para seis casas, inclusive atributos. O novo gerador lê os IDs/arquivos do catálogo e mantém o arredondamento Python original. O catálogo deve conservar o formato de registros literais documentado; a verificação rejeita catálogo vazio e IDs repetidos.

```sh
python scripts/build_data.py
python scripts/build_data.py --check
```

`--check` não escreve arquivos e compara semanticamente as fontes arredondadas com o pacote. Os aliases npm são `data:build` e `data:check`. A geração é independente de GeoNode, rede e credenciais.

## Procedimento de atualização

1. Obter o dataset aprovado pelo responsável institucional e registrar origem, data e autorização de distribuição.
2. Conferir geometria, sistema de referência e atributos utilizados pelos filtros/popups; não inferir CRS somente pelo rótulo da interface.
3. Substituir a fonte correspondente, preservando o ID do catálogo e os campos esperados. Para nova camada padrão, incluir explicitamente o registro e sua categoria; revisar contagem esperada nos testes.
4. Gerar o pacote, executar a verificação de equivalência e os testes, revisar geometria/simbologia no mapa e registrar alterações.
5. Versionar fonte e pacote juntos e publicar uma versão completa e coerente da aplicação.

O [catálogo](catalogo-camadas.md) registra contagens, geometrias e todos os campos encontrados. Os filtros consultam variantes `nome_risp`/`lim_risp`/`risp` e `nome_ais`/`lim_ais`/`ais`; os demais rótulos e atributos principais estão em `app-config.js` e `layers/attributes.js`. Alterar nomes de campos exige revisar esses consumidores.

## Reconciliação inicial

Na entrada recebida, `ciops_nucleos` tinha diferenças de atributos entre a fonte GeoJSON e o pacote embutido. Ambos possuíam 18 feições e declaravam CRS84. Como o pacote era prioritário na aplicação, a fonte dessa camada foi reconciliada com ele, preservando a versão efetivamente exibida ao usuário. Não se tratou de atualização institucional das feições. O RAR original permanece intacto para rastreabilidade.

As demais 20 camadas coincidem semanticamente com suas fontes após o arredondamento original. O pacote completo inicial foi preservado; sua regeneração deve produzir os mesmos dados. Fontes auxiliares de quadrantes e GeoPackages presentes no RAR não eram referenciadas pelo catálogo/aplicação e ficaram fora da distribuição; não foram apagadas do material original.

## Persistência

Dados padrão integram os arquivos publicados. Camadas importadas e dados recebidos de WFS ficam na memória da página; não são cadastrados em servidor. Preferências guardam visibilidade e vista do mapa; não representam backup das camadas externas. A licença, classificação de acesso e prazo de retenção de cada dataset precisam de aprovação institucional antes de publicação externa.
