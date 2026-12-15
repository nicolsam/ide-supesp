# Matriz preparatória para o formulário de política de software

Esta matriz técnica preparatória considera o “Formulário Política de Software - Infraestrutura de dados espaciais SUPESP.pdf”, versão 1.0. As seções 12.2 e 14.2 tratam do WebGIS. Os componentes de infraestrutura do GeoNode têm implantação separada.

Estados: **existente** = evidência identificada; **parcial** = cobertura incompleta; **ausente** = capacidade não implementada; **não aplicável** = não integra a arquitetura atual; **pendente institucional** = depende de definição fora do repositório.

| Seção do formulário | Estado no IDE-SUPESP | Evidência / pendência |
|---|---|---|
| Identificação: projeto e sistema | Existente | README e arquitetura: WebGIS estático IDE-SUPESP |
| Identificação: órgão, gestor, responsáveis, cronograma | Parcial | Formulário identifica responsáveis e cronograma. Responsável pela infraestrutura a definir |
| Identificação: repositório | Existente | Git independente e remoto https://github.com/nicolsam/ide-supesp; histórico anterior preservado |
| Identificação: documentação técnica | Existente | README, docs e testes versionados |
| Identificação: ferramenta de gestão e ambientes | Parcial | Homologação e produção previstas no formulário. Ferramenta de gestão e hospedagem definitiva a confirmar |
| 1. Histórico e contexto | Existente | Contexto institucional no formulário e histórico técnico no CHANGELOG |
| 2. Objetivo do sistema | Existente | Consulta e visualização geoespacial, interoperabilidade e saídas cartográficas descritas no README |
| 3. Funcionalidades | Existente | Arquitetura, inventário de métodos e testes; limites de formatos/serviços documentados |
| 4. Benefícios | Parcial | Centralização da consulta e reutilização de bibliotecas; indicadores de benefício não medidos |
| 5. Restrições | Existente | Aplicação estática, serviços externos, CORS, limites de WFS e memória em limitacoes.md |
| 6. Premissas | Parcial | Navegador/HTTP/rede; autorização dos dados e infraestrutura pendentes |
| 7. Riscos | Parcial | Registro técnico em seguranca.md e limitacoes.md; classificação formal e responsáveis pendentes |
| 8. Autenticação | Ausente | Sem contas/login próprios; credenciais de serviços externos não equivalem a autenticação da aplicação |
| 9. Logs e auditoria | Parcial | Console local e logs HTTP na imagem Nginx. Trilha central de ações do usuário ausente |
| 10. Público-alvo e perfis | Parcial | Usuários de consulta/análise geográfica; sem segregação de perfis implementada |
| 11. Proteção de dados e privacidade | Parcial | Fluxos e armazenamento descritos; classificação, base legal e retenção pendentes |
| 12. Tecnologias utilizadas | Existente | npm, Vite e dependências fixadas no lockfile. Inventário em dependencias.md e hashes dos bundles; versões não verificáveis sinalizadas |
| 13. Fluxo do sistema | Existente | Consulta, filtro, importação, OGC, raster e saídas em arquitetura.md |
| 14.2.1 e 14.2.3. Componentes e casos de uso | Existente | Diagrama e fluxos em arquitetura.md |
| 14.2.2. Hospedagem e operação | Parcial | Build de app/ para dist/ com Vite, Dockerfile, Nginx e proposta de stack no [guia de operação](operacao.md). DNS, HTTPS, implantação e homologação das origens WMS/WFS pendentes |
| 14. DER | Não aplicável como banco relacional | Modelo conceitual de objetos/feições documentado; não há banco próprio |
| 14. Serviços e chamadas | Existente | WFS/WMS e fonte local documentados; não há API HTTP própria |
| 14. Dicionário de dados | Parcial | Campos observados por camada e consumidores registrados; definições semânticas formais dependem dos produtores |
| 14. Critérios de aceite | Parcial | Testes técnicos e comparação com o original; homologação institucional pendente |
| 14. INDE / Perfil MGB | Não comprovado | A ficha de metadados existente não demonstra conformidade; não há catálogo MGB implementado |
| 14. Referências | Parcial | Código recebido e inventário técnico; referências normativas devem ser selecionadas pela área competente |

## Detalhamento dos eventos de auditoria da seção 9

| Evento | Estado |
|---|---|
| Existência de logs de auditoria | Ausente como trilha persistente; console é diagnóstico |
| Logins bem-sucedidos | Não aplicável ao cliente sem login próprio |
| Tentativas malsucedidas de login | Não aplicável ao cliente sem login próprio |
| Bloqueios de usuários | Não aplicável: não há contas geridas pelo cliente |
| Alterações de senha | Não aplicável |
| Ativação/desativação de MFA | Não aplicável |
| Alterações de perfis e privilégios | Não aplicável |
| Criação/alteração/exclusão de informações críticas | Sem auditoria central; manutenção dos dados pode ser rastreada por Git, sem equivalência a auditoria de uso |
| Operações administrativas | Administração da hospedagem fora do escopo e sem evidência fornecida |
| Quem/quando/origem/operação | Não implementado como registro consolidado |

Para completar futuramente o formulário: aprovar responsáveis e escopo institucional, definir gestão/hospedagem, formalizar autorização de publicação dos dados, resolver licenças e requisitos de acesso/auditoria, executar homologação e incorporar suas evidências. Nenhuma dessas decisões deve ser substituída por uma afirmação presumida nesta base técnica.
