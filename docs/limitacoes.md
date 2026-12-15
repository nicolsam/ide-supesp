# Limitações e decisões pendentes

Problemas e dependências preexistentes foram registrados para evitar ampliar silenciosamente a refatoração.

| Item | Estado / consequência | Próxima decisão |
|---|---|---|
| WFS sem paginação | Consulta 1.1.0/1.0.0 pode receber apenas o limite do servidor | Definir requisitos de volume e paginação em trabalho próprio |
| Fallback automático WFS → WMS | Mantido; a imagem não equivale a dados vetoriais para filtros/exportação | Avaliar mudança explícita de comportamento |
| Serviços externos | Mapas-base, geocodificação e geosserviços continuam sujeitos à disponibilidade da rede | Testar a conectividade dos navegadores em cada ambiente |
| Pacote de dados volumoso | Aproximadamente 30 MB de texto; carregado integralmente no navegador | Medir necessidade de otimização separadamente |
| Credenciais no navegador | localStorage/query strings não oferecem guarda confidencial | Definir arquitetura de acesso para serviços restritos |
| Conteúdo externo em HTML | Não há sanitização central de propriedades | Avaliar tratamento de conteúdo não confiável |
| Metadados da interface | Fonte/data/CRS são textos fixos; WGS84 e SIRGAS2000 não devem ser tratados como identificação intercambiável | Validar metadados por dataset; sem alteração visual nesta entrega |
| Formatos raster | Extensões apresentadas pela interface não comprovam suporte efetivo a todos os codecs | Homologar amostras reais por formato |
| World File | A implementação lê rotação, mas calcula extensão pelos termos de escala | Homologar imagens com rotação em trabalho específico |
| Catálogo Planet | Mosaicos e rótulos de meses são estáticos | Definir manutenção e validar disponibilidade no serviço |
| Licenças dos bundles | Alguns avisos referem arquivos LICENSE ausentes no RAR | Recuperar proveniência e avisos antes de redistribuição |
| Infraestrutura e governança | Remoto GitHub definido; sem hospedagem definitiva, responsáveis, RPO/RTO ou política de retenção definidos | Preencher matriz com decisões institucionais |

Não há backend nem banco a migrar. Não foi criado login, auditoria central ou conexão automática ao GeoNode.
