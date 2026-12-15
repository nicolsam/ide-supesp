# Operação e manutenção

## Desenvolvimento e distribuição

Executar a partir da raiz do repositório conforme o README. O Vite compila `app/` em `dist/`. A publicação inclui exclusivamente o conteúdo de `dist/`, mantendo a hierarquia. Python é usado na manutenção dos dados. Não publicar `.git`, `docs`, `tests`, `.env`, resultados de teste ou arquivos do workspace pai.

O servidor HTTP da imagem entrega os arquivos do WebGIS. Domínios, TLS, política de acesso, coleta de logs e monitoramento do ambiente ficam com a infraestrutura. CORS para serviços externos é responsabilidade desses serviços.

O catálogo está em `app/js/config/layers.js`. Mapas-base, dicionários e parâmetros raster ficam em `app/js/config/app-config.js`. O tema do Tailwind fica em `tailwind.config.cjs`. Credenciais são fornecidas pela interface; nenhum segredo deve ser incluído na distribuição estática.

## Imagem Docker e Portainer

O formulário da IDE SUPESP, seções 12.2 e 14.2.2, prevê um servidor web para `app/`. O [Dockerfile](../Dockerfile) usa Node na plataforma do construtor para executar `npm ci` e `npm run build`. O estágio final copia `dist/` para o Nginx sem privilégios de root na plataforma de destino. O Portainer gerencia a execução do contêiner. O navegador executa o WebGIS e consulta os serviços externos diretamente. GeoNode, GeoServer e PostGIS têm implantação independente.

```text
Navegador → HTTPS → proxy institucional → HTTP ide-supesp:8080 → arquivos de dist/
Navegador → HTTPS → mapas-base, busca e serviços WMS/WFS
```

A [configuração do Nginx](../docker/default.conf) serve a aplicação em `/`. Os GeoJSON usam `application/geo+json` e arquivos ausentes retornam 404. O servidor oferece gzip e solicita revalidação do cache porque o HTML, os GeoJSON e o pacote de camadas mantêm URLs estáveis entre versões. O Docker consulta `/healthz`, que serve o próprio `index.html`. Esse teste cobre o servidor e a página inicial. A validação das camadas e integrações requer os [testes do WebGIS](testes.md).

### Validação local

Siga o [README](../README.md#validar-com-docker). O primeiro build baixa as bases públicas de Node e Nginx e as dependências do npm. A [lista de inclusão](../.dockerignore) limita o contexto aos arquivos de distribuição e configuração. Revise-a ao adicionar novos formatos ou diretórios. O build com `.` inclui arquivos locais que correspondam aos padrões, mesmo que ainda estejam fora do Git.

### Build de entrega

Depois que o Dockerfile, a configuração e os arquivos do WebGIS estiverem versionados, escolha o commit revisado. No exemplo abaixo, `HEAD` indica o commit atual e `0.1.1` é uma versão ilustrativa. Execute na raiz do projeto em um shell POSIX.

```sh
commit=$(git rev-parse --verify HEAD)
versao=0.1.1
git archive --format=tar "$commit" .dockerignore Dockerfile docker/default.conf \
  package.json package-lock.json vite.config.js tailwind.config.cjs app/ |
  docker buildx build --platform linux/amd64 --load \
    --build-arg APP_VERSION="$versao" --build-arg VCS_REF="$commit" \
    --build-arg BUILD_DATE="$(date -u +%FT%TZ)" -t "ide-supesp:dev-$versao" -
docker image inspect --format '{{.Os}}/{{.Architecture}} {{json .Config.Labels}}' "ide-supesp:dev-$versao"
```

O Git fornece ao build apenas os caminhos selecionados do commit, sem arquivos locais extras. A imagem fica no Docker local. Confira a arquitetura, versão e revisão nos metadados. Repita os [testes](testes.md#validação-da-imagem-docker) usando essa tag e o mesmo commit no diretório de trabalho. O comando não envia a imagem ao registry.

### Proposta para a infraestrutura

O [exemplo de stack](../docker/compose.portainer.yaml) considera Docker Standalone e um proxy reverso conectado a uma rede Docker externa já existente. Não publica porta no host. O sistema de arquivos é somente leitura, com `/tmp` em memória. Não há volumes persistentes ou segredos da aplicação. Se o ambiente usar Swarm ou proxy fora do Docker, valide rede, roteamento e opções de execução com a infraestrutura antes do deploy.

### Imagem por ambiente

No Portainer, use a mesma stack nos dois ambientes. Defina `IDE_SUPESP_IMAGE` com a referência completa da imagem e `REDE_PROXY` com o nome da rede do proxy de cada ambiente. As versões abaixo são exemplos e podem evoluir de forma independente.

| Ambiente | Padrão da tag | Exemplo de valor de `IDE_SUPESP_IMAGE` |
|---|---|---|
| Produção | `vX.Y.Z` | `registry.gitlab.com/sspds_supesp/supesp/ide-supesp:v0.1.0` |
| Desenvolvimento | `dev-X.Y.Z` | `registry.gitlab.com/sspds_supesp/supesp/ide-supesp:dev-0.1.1` |

Para conferir as duas referências em um shell POSIX sem criar serviços ou acessar o registry, execute os comandos abaixo na raiz do projeto.

```sh
repositorio=registry.gitlab.com/sspds_supesp/supesp/ide-supesp
IDE_SUPESP_IMAGE="$repositorio:v0.1.0" REDE_PROXY=proxy-teste docker compose -f docker/compose.portainer.yaml config --images
IDE_SUPESP_IMAGE="$repositorio:dev-0.1.1" REDE_PROXY=proxy-teste docker compose -f docker/compose.portainer.yaml config --images
```

### Publicação e recuperação

1. Os servidores usam AMD64. Gere a imagem com `--platform linux/amd64` e confira se `docker image inspect` retorna `linux/amd64` conforme o [README](../README.md#validar-com-docker). A stack solicita essa mesma plataforma.
2. Antes de distribuir, revise os direitos e os atributos das 21 camadas, das imagens e das bibliotecas. Todos os arquivos servidos podem ser baixados por quem acessa o site. Registre o commit, a versão dos dados, os testes e, após publicação autorizada, o digest da imagem. Use uma nova tag para cada entrega.
3. Após a publicação, configure no Portainer o acesso de leitura ao registry privado com [permissão de pull do GitLab](https://docs.gitlab.com/user/packages/container_registry/authenticate_with_container_registry/). No [editor de stacks](https://docs.portainer.io/user/docker/stacks/add), defina as duas variáveis do ambiente. Se um proxy atender aos dois ambientes, use nomes de destino exclusivos por ambiente e confira o roteamento de cada domínio.
4. Encaminhe a raiz do domínio para `http://ide-supesp:8080` na rede interna. O formulário propõe `https://ide-dev.supesp.ce.gov.br` e `https://ide.supesp.ce.gov.br`. Confirme DNS, certificados e regras de acesso. Verifique em cada origem o carregamento, as camadas, as exportações e WMS/WFS com HTTPS, CORS, autenticação e permissões reais.
5. Ao promover uma versão homologada, atribua a tag de produção à mesma imagem e confira o digest. Por exemplo, `dev-0.1.1` pode ser promovida a `v0.1.1`. Para reverter, restaure a referência anterior em `IDE_SUPESP_IMAGE`, confira o digest registrado, recrie o serviço e repita os testes. Código e camadas locais voltam juntos.

## Repositório remoto

O remoto informado pelo responsável é `nicolsam/ide-supesp` no GitHub. O conteúdo antigo de GeoServer/GeoNetwork/PostGIS foi removido da versão atual por solicitação expressa, preservando os commits anteriores. Nenhum serviço ou volume dessa infraestrutura foi operado ou apagado.

```sh
git clone https://github.com/nicolsam/ide-supesp.git
cd ide-supesp
```

O remoto `origin` usa HTTPS; a URL SSH equivalente é `git@github.com:nicolsam/ide-supesp.git`. SSH exige uma chave autorizada no GitHub. Mantenedores devem usar branches e revisão para novas mudanças. Não foi configurada automação de implantação, proteção de branch ou CI. A política de visibilidade, autorização dos dados/imagens e licenças de terceiros permanece responsabilidade institucional.

## Versões, atualização e recuperação

- Revisar diffs, executar os testes e atualizar CHANGELOG antes de disponibilizar uma versão.
- Atualizar bibliotecas npm com versão exata e revisar o `package-lock.json` junto com o `package.json`. Validar a distribuição gerada e os avisos em `dist/licenses/`.
- Para backup do projeto, copiar o repositório ou criar `git bundle create backup.bundle --all` em destino aprovado. Manter cópias independentes do material-fonte e das versões publicadas.
- Para recuperar uma versão, prefira a imagem anterior pelo digest. Se for preciso reconstruir, use o commit completo com seu lockfile e suas configurações de build em um diretório separado.
- Testar a cópia recuperada em ambiente separado. RPO, RTO, retenção, destino de backups e responsáveis não foram definidos.

## Diagnóstico

| Sintoma | Conferência |
|---|---|
| Interface sem estilo ou mapa | Arquivos em `dist/assets/` e `dist/vendor/`, resposta HTTP e console do navegador |
| Camada padrão ausente | ID no catálogo, script de dados, arquivo local, `data:check` e erros de carregamento |
| WFS aparece como WMS | Fallback original após falha de rede/CORS/formato; conferir resposta do serviço |
| Imagem Planet indisponível | Credencial autorizada informada pelo usuário, mosaico configurado e validade do serviço |
| Preferência não persiste | Bloqueio/limpeza de localStorage, navegação privada ou mudança de origem |
| Importação falha | Formato real do arquivo, biblioteca correspondente, projeção e mensagens no console |
| Imagem/logo ausente na impressão | Raiz de publicação e caminhos `assets/images/` |

Há mensagens no console do navegador, mas nenhuma coleta central de logs ou alerta. Diagnóstico não deve compartilhar URLs contendo chaves, headers de autorização ou dados restritos.
