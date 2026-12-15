# Segurança e privacidade: estado observado

## Fronteiras

Não há login próprio, usuários, perfis, MFA ou autorização por recurso implementados nesta aplicação estática. O acesso aos arquivos publicados depende da hospedagem. Ocultar uma camada na interface não protege seu conteúdo: todas as camadas padrão e o pacote embutido são distribuídos ao navegador.

A autenticação de um geosserviço externo é distinta de autenticação no IDE-SUPESP. O cliente existente aceita credenciais de serviços em query string, Bearer e Basic, conforme a ferramenta utilizada. Isso não estabelece controle institucional de contas ou auditoria.

## Credenciais e armazenamento

Foram identificadas duas credenciais padrão no código original e um fallback literal repetindo a credencial Planet. Seus valores foram removidos antes do primeiro commit; nenhum valor é reproduzido nesta documentação. A funcionalidade continua recebendo credenciais nos campos existentes. A equipe responsável pelo serviço deve avaliar a revogação/rotação das credenciais presentes no material original.

| Chave localStorage | Conteúdo |
|---|---|
| `ide_map_view` | Centro e zoom do mapa |
| `ide_camadas_ativas` | IDs de camadas marcadas como ativas |
| `PLANET_API_KEY` | Credencial Planet fornecida pelo usuário |
| `GEOSERVICO_API_KEY` | Credencial de geosserviço fornecida pelo usuário |

localStorage não é cofre: scripts da mesma origem podem acessá-lo e não há expiração implementada. A remoção pode ser feita pelas ferramentas do navegador/limpeza dos dados do site. Camadas importadas, seleções e rasters externos são mantidos em memória, sem persistência de servidor nesta base.

## Dados e comunicações

O navegador carrega bibliotecas de frontend e a fonte Inter da própria aplicação. Mapas-base Esri, Nominatim e serviços informados pelo usuário ainda recebem requisições externas. Consultas de endereço são enviadas ao Nominatim. Arquivos selecionados são lidos por FileReader no navegador; não há endpoint próprio de upload. Exportações criam arquivos locais via Blob/download.

Propriedades das feições são utilizadas em HTML de popups, painéis e relatórios. Não há política central de sanitização implementada. A avaliação e correção de conteúdo não confiável são uma pendência de segurança, especialmente para arquivos e WFS externos. Não foi executado teste de intrusão.

## Logs e auditoria

`console.log`, `console.warn` e `console.error` auxiliam o diagnóstico local. Na imagem Docker, o Nginx escreve na saída padrão data/hora, método, caminho sem parâmetros de consulta, status e bytes enviados. A rota de saúde é excluída desse log. Os erros vão para a saída de erro e podem conter detalhes da requisição. Cabe à infraestrutura revisar também os logs do proxy e definir acesso, coleta, rotação e retenção.

Eventos de login, senha, MFA e privilégios não se aplicam ao cliente atual por ausência de contas próprias. Auditoria de importação, exportação ou consulta não existe como histórico central. Não declarar atendimento desses requisitos no formulário.

## Pendências institucionais

Classificação dos dados, autorização de publicação, responsáveis, base legal, política de retenção, requisitos de autenticação, auditoria, hospedagem e continuidade exigem decisões externas ao código. A documentação não afirma conformidade legal ou homologação de segurança.
