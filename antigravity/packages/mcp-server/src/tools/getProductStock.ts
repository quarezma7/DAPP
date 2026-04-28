import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { Product } from '@antigravity/types';
import { GetProductStockInput, ProductStockBase } from '../schemas/zod.schemas.js';

export function registerGetProductStock(server: McpServer): void {
  server.tool(
    'get_product_stock',
    'Get current stock levels for a product by ID or SKU',
    {
      productId: ProductStockBase.shape.productId,
      sku: ProductStockBase.shape.sku,
    },
    async (args) => {
      const input = GetProductStockInput.parse(args);

      const filter: Record<string, unknown> = {};
      if (input.productId) filter['_id'] = input.productId;
      if (input.sku) filter['sku'] = input.sku;

      const product = await Product.findOne(filter)
        .select('name sku currentStock reservedStock updatedAt')
        .lean();

      if (!product) {
        return {
          content: [
            {
              type: 'text' as const,
              text: JSON.stringify({ error: 'Product not found' }),
            },
          ],
        };
      }

      const availableStock = Math.max(
        0,
        product.currentStock - product.reservedStock
      );

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify(
              {
                name: product.name,
                sku: product.sku,
                currentStock: product.currentStock,
                reservedStock: product.reservedStock,
                availableStock,
                lastUpdated: product.updatedAt,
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
