# Operação e manutenção

## Desenvolvimento e distribuição

Executar a partir da raiz do repositório conforme o README. Python e Node são ferramentas locais de manutenção/teste; não são backend da aplicação. A publicação consiste exclusivamente no conteúdo de `app/`, mantendo a hierarquia. Não publicar `.git`, `docs`, `tests`, `.env`, resultados de teste ou arquivos do workspace pai.

O servidor definitivo, domínio, TLS, controle de acesso, logs HTTP, cabeçalhos, cache e monitoramento não estão implementados aqui. Devem ser definidos pela equipe de infraestrutura. CORS para serviços externos é responsabilidade desses serviços; mudar o cliente não concede permissão de leitura.

O catálogo visual está em `js/config/layers.js`; mapas-base, dicionários e parâmetros raster em `js/config/app-config.js`; o Tailwind é configurado em arquivo próprio. Preservar a ordem dos scripts no HTML. Credenciais são fornecidas pela interface; nenhum segredo deve ser incluído na distribuição estática.

## Repositório remoto

O remoto informado pelo responsável é `nicolsam/ide-supesp` no GitHub. O conteúdo antigo de GeoServer/GeoNetwork/PostGIS foi removido da versão atual por solicitação expressa, preservando os commits anteriores. Nenhum serviço ou volume dessa infraestrutura foi operado ou apagado.

```sh
git clone https://github.com/nicolsam/ide-supesp.git
cd ide-supesp
```

O remoto `origin` usa HTTPS; a URL SSH equivalente é `git@github.com:nicolsam/ide-supesp.git`. SSH exige uma chave autorizada no GitHub. Mantenedores devem usar branches e revisão para novas mudanças. Não foi configurada automação de implantação, proteção de branch ou CI. A política de visibilidade, autorização dos dados/imagens e licenças de terceiros permanece responsabilidade institucional.

## Versões, atualização e recuperação

- Revisar diffs, executar os testes e atualizar CHANGELOG antes de disponibilizar uma versão.
- Atualizar bibliotecas em alteração separada; as bibliotecas de produção não foram atualizadas nesta refatoração. URLs sem versão permanecem uma pendência de reprodutibilidade.
- Para backup do projeto, copiar o repositório ou criar `git bundle create backup.bundle --all` em destino aprovado. Manter cópias independentes do material-fonte e das versões publicadas.
- Para recuperar uma distribuição anterior, usar `git archive --format=zip --output=versao.zip <commit> app` e publicar o conteúdo da pasta `app` desse ZIP. Não sobrescrever alterações locais de manutenção.
- Testar a cópia recuperada em ambiente separado. RPO, RTO, retenção, destino de backups e responsáveis não foram definidos.

## Diagnóstico

| Sintoma | Conferência |
|---|---|
| Interface sem estilo ou mapa | Disponibilidade das CDNs, fontes e Leaflet; console e aba de rede |
| Camada padrão ausente | ID no catálogo, script de dados, arquivo local, `data:check` e erros de carregamento |
| WFS aparece como WMS | Fallback original após falha de rede/CORS/formato; conferir resposta do serviço |
| Imagem Planet indisponível | Credencial autorizada informada pelo usuário, mosaico configurado e validade do serviço |
| Preferência não persiste | Bloqueio/limpeza de localStorage, navegação privada ou mudança de origem |
| Importação falha | Formato real do arquivo, biblioteca correspondente, projeção e mensagens no console |
| Imagem/logo ausente na impressão | Raiz de publicação e caminhos `assets/images/` |

Há mensagens no console do navegador, mas nenhuma coleta central de logs ou alerta. Diagnóstico não deve compartilhar URLs contendo chaves, headers de autorização ou dados restritos.
