import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import {
  registerAppResource,
  registerAppTool,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

const widgetHtml = readFileSync(new URL("./public/drao-widget.html", import.meta.url), "utf8");
const RESOURCE_URI = "ui://drao/dashboard.html";
const categories = [
  "fotografia", "edicao de imagem", "design", "identidade visual", "video",
  "audiovisual", "moda e combinacao de roupas", "ambientes e decoracao",
  "documentos", "apresentacoes", "ideias e projetos", "produtos", "texto e comunicacao",
  "outro"
] as const;
const categorySchema = z.enum(categories);
const baseInput = {
  category: categorySchema,
  material: z.string().min(1).max(12000).describe("Descrição, conteúdo ou transcrição do material a avaliar. Para imagens, descreva o que está visível ou use o anexo na conversa."),
  goal: z.string().max(2000).optional(),
  audience: z.string().max(1000).optional(),
  constraints: z.string().max(2000).optional(),
};
const rubric = `DRAO — MODO IMPLACÁVEL. Avalie o resultado, não a pessoa. Seja direto, técnico e verificável. Não invente evidências, não confunda gosto pessoal com erro objetivo e não elogie por educação. Separe fatos observáveis, inferências e preferências. Atribua nota de 0 a 10 apenas quando a categoria permitir critérios defensáveis; explique os critérios e a incerteza. 10 é excepcional e raro. Nunca avalie atratividade, beleza física, peso, formato corporal ou traços físicos de uma pessoa. Em fotos de pessoas, avalie apenas aspectos técnicos da imagem (luz, foco, composição, cor, edição e fidelidade), não a aparência da pessoa.`;

function result(tool: string, task: string, args: Record<string, unknown>, extra = {}) {
  const payload = {
    product: "DRAO",
    mode: "IMPLACÁVEL",
    tool,
    task,
    category: args.category,
    goal: args.goal ?? null,
    audience: args.audience ?? null,
    constraints: args.constraints ?? null,
    material: args.material,
    operating_rules: rubric,
    required_report: [
      "Veredito direto", "Nota geral (0–10), se aplicável", "Critérios e notas individuais",
      "Evidências observáveis", "Falhas prioritárias", "O que funciona", "Correções concretas",
      "Limitações e grau de confiança"
    ],
    ...extra,
  };
  return {
    content: [{ type: "text" as const, text: `DRAO ${tool}: contexto preparado. Analise o material fornecido seguindo as regras e a estrutura do relatório.` }],
    structuredContent: payload,
  };
}

function createDraoServer() {
  const server = new McpServer({ name: "drao-critical-evaluator", version: "0.1.0" });
  registerAppResource(server, "drao-dashboard", RESOURCE_URI, {}, async () => ({
    contents: [{ uri: RESOURCE_URI, mimeType: RESOURCE_MIME_TYPE, text: widgetHtml }],
  }));

  registerAppTool(server, "drao_analyze", {
    title: "DRAO · Avaliação completa",
    description: "Avalia criticamente um material, projeto ou resultado com critérios explícitos e relatório estruturado.",
    inputSchema: baseInput,
    _meta: { ui: { resourceUri: RESOURCE_URI } },
  }, async (args) => result("Avaliação completa", "Faça uma auditoria crítica integral do material.", args));

  registerAppTool(server, "drao_compare", {
    title: "DRAO · Comparar opções",
    description: "Compara duas ou mais alternativas pelos mesmos critérios, apontando diferenças e melhor escolha para o objetivo informado.",
    inputSchema: {
      category: categorySchema,
      material: z.string().min(1).max(16000).describe("Descreva as opções A, B (e outras), separando-as claramente."),
      goal: z.string().min(1).max(2000),
      audience: z.string().max(1000).optional(),
      constraints: z.string().max(2000).optional(),
    },
    _meta: { ui: { resourceUri: RESOURCE_URI } },
  }, async (args) => result("Comparação", "Compare todas as alternativas com pesos e critérios idênticos. Não favoreça uma opção por ordem de apresentação.", args, { comparison_rules: ["Tabela lado a lado", "Vantagens e desvantagens verificáveis", "Trade-offs", "Vencedor por objetivo", "Quando a alternativa perdedora seria melhor"] }));

  registerAppTool(server, "drao_research", {
    title: "DRAO · Pesquisa de referências",
    description: "Prepara uma avaliação baseada em referências externas. O assistente deve pesquisar fontes atuais quando necessário e separar fatos de opinião.",
    inputSchema: {
      category: categorySchema,
      material: z.string().min(1).max(12000).describe("O que deve ser pesquisado, auditado ou comparado com referências."),
      goal: z.string().max(2000).optional(),
      audience: z.string().max(1000).optional(),
      constraints: z.string().max(2000).optional(),
    },
    _meta: { ui: { resourceUri: RESOURCE_URI } },
  }, async (args) => result("Pesquisa de referências", "Pesquise referências confiáveis e atuais quando isso melhorar a análise. Cite fontes, datas e limitações; nunca invente benchmarks.", args, { research_protocol: ["Definir critérios antes de pesquisar", "Priorizar fontes primárias e padrões reconhecidos", "Verificar atualidade", "Comparar com exemplos relevantes", "Citar fontes e distinguir evidência de opinião"] }));

  registerAppTool(server, "drao_improve", {
    title: "DRAO · Plano de melhoria",
    description: "Transforma uma crítica em plano de correção priorizado, executável e mensurável.",
    inputSchema: baseInput,
    _meta: { ui: { resourceUri: RESOURCE_URI } },
  }, async (args) => result("Plano de melhoria", "Identifique os gargalos e produza um plano de melhoria em ordem de impacto, esforço e dependências.", args, { improvement_plan: ["Correções críticas", "Melhorias de alto impacto", "Ajustes opcionais", "Sequência recomendada", "Critérios para validar a versão revisada"] }));

  registerAppTool(server, "drao_score", {
    title: "DRAO · Nota fundamentada",
    description: "Aplica uma rubrica explícita e atribui nota fundamentada, sem inflação de pontuação.",
    inputSchema: {
      category: categorySchema,
      material: z.string().min(1).max(12000),
      goal: z.string().max(2000).optional(),
      audience: z.string().max(1000).optional(),
      constraints: z.string().max(2000).optional(),
    },
    _meta: { ui: { resourceUri: RESOURCE_URI } },
  }, async (args) => result("Pontuação", "Construa uma rubrica adequada à categoria, distribua pesos que somem 100%, pontue cada critério e justifique a nota final. Se não houver evidência suficiente, não force uma nota.", args, { score_scale: { "0–1": "Péssimo", "2–3": "Muito ruim", "4–5": "Medíocre", "6": "Razoável", "7": "Bom", "8": "Muito bom", "9": "Excelente", "10": "Excepcional — raro" } }));

  return server;
}

const port = Number(process.env.PORT ?? 8787);
const MCP_PATH = "/mcp";
const httpServer = createServer(async (req, res) => {
  if (!req.url) { res.writeHead(400).end("Missing URL"); return; }
  const url = new URL(req.url, `http://${req.headers.host ?? "localhost"}`);
  if (req.method === "GET" && url.pathname === "/") {
    res.writeHead(200, { "content-type": "text/plain; charset=utf-8" }).end("DRAO MCP server · Modo Implacável · /mcp");
    return;
  }
  if (req.method === "OPTIONS" && url.pathname === MCP_PATH) {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, GET, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "content-type, mcp-session-id, mcp-protocol-version",
      "Access-Control-Expose-Headers": "Mcp-Session-Id",
    }).end();
    return;
  }
  if (url.pathname === MCP_PATH && req.method && ["POST", "GET", "DELETE"].includes(req.method)) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id");
    const server = createDraoServer();
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    res.on("close", () => { void transport.close(); void server.close(); });
    try { await server.connect(transport); await transport.handleRequest(req, res); }
    catch (error) { console.error("MCP request error:", error); if (!res.headersSent) res.writeHead(500).end("Internal server error"); }
    return;
  }
  res.writeHead(404).end("Not Found");
});
httpServer.listen(port, () => console.log(`DRAO MCP server listening on http://localhost:${port}${MCP_PATH}`));
