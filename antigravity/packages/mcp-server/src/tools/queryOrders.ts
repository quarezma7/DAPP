import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { Order } from '@antigravity/types';
import { QueryOrdersInput } from '../schemas/zod.schemas.js';

export function registerQueryOrders(server: McpServer): void {
  server.tool(
    'query_orders',
    'Query orders from the database with optional filters',
    {
      status: QueryOrdersInput.shape.status,
      startDate: QueryOrdersInput.shape.startDate,
      endDate: QueryOrdersInput.shape.endDate,
      userId: QueryOrdersInput.shape.userId,
      governorate: QueryOrdersInput.shape.governorate,
      limit: QueryOrdersInput.shape.limit,
    },
    async (args) => {
      const input = QueryOrdersInput.parse(args);

      const filter: Record<string, unknown> = {};

      if (input.status) filter['status'] = input.status;
      if (input.userId) filter['userId'] = input.userId;
      if (input.governorate) filter['governorate'] = input.governorate;

      if (input.startDate ?? input.endDate) {
        filter['createdAt'] = {};
        if (input.startDate) {
          (filter['createdAt'] as Record<string, Date>)['$gte'] = new Date(input.startDate);
        }
        if (input.endDate) {
          (filter['createdAt'] as Record<string, Date>)['$lte'] = new Date(input.endDate);
        }
      }

      const orders = await Order.find(filter)
        .sort({ createdAt: -1 })
        .limit(input.limit)
        .lean();

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify({ count: orders.length, orders }, null, 2),
          },
        ],
      };
    }
  );
}
