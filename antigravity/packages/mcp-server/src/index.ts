import 'dotenv/config';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { connectMongo } from './db/mongodb.js';
import { registerQueryOrders } from './tools/queryOrders.js';
import { registerGetProductStock } from './tools/getProductStock.js';
import { registerAnalyzeRevenue } from './tools/analyzeRevenue.js';
import { registerGetAiInsight } from './tools/getAiInsight.js';
import { registerGetDeliveryStatus } from './tools/getDeliveryStatus.js';

async function main(): Promise<void> {
  await connectMongo();

  const server = new McpServer({
    name: 'antigravity-mcp',
    version: '0.1.0',
  });

  // Register all tools
  registerQueryOrders(server);
  registerGetProductStock(server);
  registerAnalyzeRevenue(server);
  registerGetAiInsight(server);
  registerGetDeliveryStatus(server);

  // Transport: stdio for Cursor / Claude Desktop
  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.error('[MCP] Antigravity MCP Server running on stdio');
}

main().catch((err: unknown) => {
  console.error('[MCP] Fatal error:', err);
  process.exit(1);
});
