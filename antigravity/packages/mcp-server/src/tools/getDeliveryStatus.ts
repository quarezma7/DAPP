import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { Order } from '@antigravity/types';
import { GetDeliveryStatusInput } from '../schemas/zod.schemas.js';

export function registerGetDeliveryStatus(server: McpServer): void {
  server.tool(
    'get_delivery_status',
    'Get full delivery status and tracking info for an order',
    {
      orderId: GetDeliveryStatusInput.shape.orderId,
    },
    async (args) => {
      const input = GetDeliveryStatusInput.parse(args);

      const order = await Order.findOne({
        $or: [
          { _id: input.orderId.match(/^[0-9a-fA-F]{24}$/) ? input.orderId : null },
          { orderNumber: input.orderId },
        ],
      })
        .select('orderNumber status statusHistory carrier trackingNumber deliveryNotes updatedAt')
        .lean();

      if (!order) {
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ error: 'Order not found' }),
            },
          ],
        };
      }

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify(
              {
                orderNumber: order.orderNumber,
                carrier: order.carrier ?? null,
                trackingNumber: order.trackingNumber ?? null,
                status: order.status,
                statusHistory: order.statusHistory,
                deliveryNotes: order.deliveryNotes ?? null,
                updatedAt: order.updatedAt,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );
}
