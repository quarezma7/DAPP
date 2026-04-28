import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { SSEClientTransport } from '@modelcontextprotocol/sdk/client/sse.js';
import { google } from '@ai-sdk/google';
import { generateText, tool } from 'ai';
import { z } from 'zod';

interface McpToolResult {
  content: Array<{ type: string; text: string }>;
}

interface AgentResponse {
  reply: string;
  toolsUsed: string[];
  sources: unknown[];
}

let mcpClient: Client | null = null;

async function getMcpClient(): Promise<Client> {
  if (mcpClient) return mcpClient;

  const mcpUrl = process.env['MCP_SERVER_URL'] ?? 'http://localhost:3010';

  mcpClient = new Client({ name: 'ai-assistant', version: '0.1.0' });
  const transport = new SSEClientTransport(new URL(`${mcpUrl}/sse`));
  await mcpClient.connect(transport);

  return mcpClient;
}

function getAIModel(): any {
  const provider = process.env['AI_PROVIDER'] ?? 'google';
  if (provider === 'anthropic') {
    return anthropic('claude-3-5-sonnet-20241022');
  }
  if (provider === 'openai') {
    return openai('gpt-4o');
  }
  return google('gemini-1.5-pro-latest');
}

export async function runMcpAgent(
  question: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<AgentResponse> {
  const toolsUsed: string[] = [];
  const sources: unknown[] = [];

  const client = await getMcpClient().catch(() => null);

  // Build tool definitions — call MCP server if available, else skip
  const tools = client
    ? {
        query_orders: tool({
          description: 'Query orders with filters',
          parameters: z.object({
            status: z.string().optional(),
            limit: z.number().optional(),
            governorate: z.string().optional(),
          }),
          execute: async (args) => {
            toolsUsed.push('query_orders');
            const result = await client.callTool({ name: 'query_orders', arguments: args }) as McpToolResult;
            const text = result.content[0]?.text ?? '{}';
            const data = JSON.parse(text) as unknown;
            sources.push(data);
            return data;
          },
        }),
        get_product_stock: tool({
          description: 'Get stock levels for a product',
          parameters: z.object({
            sku: z.string().optional(),
            productId: z.string().optional(),
          }),
          execute: async (args) => {
            toolsUsed.push('get_product_stock');
            const result = await client.callTool({ name: 'get_product_stock', arguments: args }) as McpToolResult;
            const text = result.content[0]?.text ?? '{}';
            const data = JSON.parse(text) as unknown;
            sources.push(data);
            return data;
          },
        }),
        analyze_revenue: tool({
          description: 'Analyze revenue by period',
          parameters: z.object({
            period: z.enum(['daily', 'weekly', 'monthly', 'yearly']),
            startDate: z.string().optional(),
            endDate: z.string().optional(),
          }),
          execute: async (args) => {
            toolsUsed.push('analyze_revenue');
            const result = await client.callTool({ name: 'analyze_revenue', arguments: args }) as McpToolResult;
            const text = result.content[0]?.text ?? '{}';
            const data = JSON.parse(text) as unknown;
            sources.push(data);
            return data;
          },
        }),
      }
    : {};

  const model = getAIModel();

  const { text } = await generateText({
    model,
    system: `You are an AI assistant for SilYaz, a Tunisian e-commerce platform.
Answer in the same language as the question (Arabic or French).
All prices are in Tunisian Dinar (DT).
Be concise and helpful. Use the available tools to fetch live data when needed.`,
    messages: [
      ...history.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content,
      })),
      { role: 'user' as const, content: question },
    ],
    tools,
    maxSteps: 5,
  });

  return {
    reply: text,
    toolsUsed,
    sources,
  };
}
