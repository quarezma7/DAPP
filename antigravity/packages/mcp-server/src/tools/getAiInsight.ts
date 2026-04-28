import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import OpenAI from 'openai';
import { Order, Product } from '@antigravity/types';
import { GetAiInsightInput } from '../schemas/zod.schemas.js';

export function registerGetAiInsight(server: McpServer): void {
  server.tool(
    'get_ai_insight',
    'Generate AI-powered business insights using live MongoDB data',
    {
      question: GetAiInsightInput.shape.question,
    },
    async (args) => {
      const input = GetAiInsightInput.parse(args);

      // Gather live context from MongoDB
      const [recentOrders, lowStockProducts, orderStats] = await Promise.all([
        Order.find({}).sort({ createdAt: -1 }).limit(10).lean(),
        Product.find({ $expr: { $lt: ['$currentStock', 10] }, isActive: true })
          .select('name sku currentStock')
          .lean(),
        Order.aggregate([
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 },
              revenue: { $sum: '$total' },
            },
          },
        ]),
      ]);

      const context = JSON.stringify(
        {
          recentOrders: recentOrders.slice(0, 5),
          lowStockProducts,
          orderStatsByStatus: orderStats,
        },
        null,
        2
      );

      const apiKey = process.env['OPENAI_API_KEY'];
      if (!apiKey) throw new Error('OPENAI_API_KEY is not set');

      const openai = new OpenAI({ apiKey });

      const response = await openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content:
              'You are a business intelligence analyst for Antigravity, a Tunisian e-commerce platform. Answer concisely in the same language as the question (Arabic or French). All prices are in Tunisian Dinar (DT).',
          },
          {
            role: 'user',
            content: `Context (live DB data):\n${context}\n\nQuestion: ${input.question}`,
          },
        ],
        max_tokens: 600,
        temperature: 0.3,
      });

      const reply = response.choices[0]?.message.content ?? 'No response generated';

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify({ question: input.question, insight: reply }, null, 2),
          },
        ],
      };
    }
  );
}
