# DRAO — ChatGPT App / MCP (starter v1.0)

Projeto inicial de um app MCP para conectar ferramentas DRAO ao ChatGPT. Identidade Dark Premium e comportamento Modo Implacável.

## Ferramentas
- `drao_analyze`: avaliação completa.
- `drao_compare`: comparação de alternativas.
- `drao_research`: protocolo para pesquisa de referências.
- `drao_improve`: plano de melhoria.
- `drao_score`: rubrica e pontuação fundamentada.

## Requisitos
- Node.js 22.6 ou superior.
- npm.
- Um host HTTPS público para conexão ao ChatGPT durante testes/uso remoto.

## Executar localmente
```bash
npm install
npm run dev
```
O endpoint MCP ficará em `http://localhost:8787/mcp`.

Para inspecionar localmente, em outro terminal:
```bash
npm run inspect
```
No MCP Inspector, escolha Streamable HTTP e informe `http://localhost:8787/mcp`.

## Conectar ao ChatGPT
1. Publique este servidor em um host que forneça HTTPS público.
2. Confirme que `https://SEU_HOST/mcp` responde ao protocolo MCP.
3. No ChatGPT, abra Configurações → Apps/Conectores (a nomenclatura pode variar) e habilite o modo de desenvolvedor, se disponível na sua conta.
4. Adicione um app/conector personalizado usando a URL HTTPS terminada em `/mcp`.
5. Teste cada ferramenta com material não sensível.

A disponibilidade de conectores MCP personalizados depende do plano, workspace, região e configurações atuais do ChatGPT. Este pacote não foi publicado nem conectado automaticamente.

## Limites importantes desta versão
- As ferramentas estruturam a tarefa e entregam rubricas/contexto ao modelo; a análise substantiva é realizada pelo modelo do ChatGPT durante a conversa.
- `drao_research` define um protocolo de pesquisa, mas não possui um mecanismo de busca próprio.
- A interface é um painel de identidade/visão geral; os resultados detalhados continuam no fluxo de conversa.
- Não há banco de dados, login, armazenamento de avaliações ou autenticação de usuário nesta versão inicial.
- O DRAO avalia aspectos técnicos de imagens de pessoas (luz, foco, composição, cor e edição), não atratividade, beleza física ou características corporais.

## Segurança para produção
Antes de disponibilizar publicamente, adicione autenticação, limites de requisição, logging sem conteúdo sensível, política de privacidade, CORS/origens restritas e monitoramento. Não exponha o servidor sem controles de acesso.
