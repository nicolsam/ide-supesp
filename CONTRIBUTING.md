# Contribuição

1. Crie uma branch para a alteração (`git switch -c melhoria/descricao`).
2. Preserve IDs de camadas, seletores HTML, chaves de armazenamento e interfaces públicas. Mudanças de interface devem ser solicitadas explicitamente.
3. Edite o módulo responsável pela funcionalidade. Módulos de recursos recebem o estado compartilhado por `this`; não criam outra instância de mapa ou controlador.
4. Exporte as novas classes de recursos e registre-as em `app/js/webgis.js`. Use classes Tailwind completas nas strings geradas pelo JavaScript. `composeFeatures` rejeita sobrescritas de métodos.
5. Para dados, edite as fontes e regenere o pacote; nunca altere somente o arquivo gerado.
6. Execute `npm ci`, `npm test`, `python3 scripts/build_data.py --check` e, para alterações funcionais/visuais, `npm run test:browser`.
7. Atualize documentação, matriz de requisitos e CHANGELOG quando o comportamento ou a operação mudar.
8. Revise `git diff --check`, `git diff --cached --stat` e `git diff --cached` antes do commit. Não inclua credenciais, arquivos enviados por usuários, downloads ou resultados temporários.

Use commits pequenos com descrição objetiva. Bibliotecas de terceiros não devem ser reformatadas; atualizações devem registrar origem, versão, licença, hashes e testes. Não há serviço remoto de revisão ou CI configurado: a política de aprovação depende do futuro mantenedor.
