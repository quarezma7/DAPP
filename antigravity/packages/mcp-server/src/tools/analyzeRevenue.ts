import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { Order } from '@antigravity/types';
import { AnalyzeRevenueInput } from '../schemas/zod.schemas.js';

type GroupFormat = '%Y-%m-%d' | '%Y-%W' | '%Y-%m' | '%Y';

const GROUP_FORMATS: Record<string, GroupFormat> = {
  daily: '%Y-%m-%d',
  weekly: '%Y-%W',
  monthly: '%Y-%m',
  yearly: '%Y',
};

interface RevenueRow {
  date: string;
  totalRevenue: number;
  orderCount: number;
  avgOrderValue: number;
}

export function registerAnalyzeRevenue(server: McpServer): void {
  server.tool(
    'analyze_revenue',
    'Analyze revenue grouped by time period',
    {
      period: AnalyzeRevenueInput.shape.period,
      startDate: AnalyzeRevenueInput.shape.startDate,
      endDate: AnalyzeRevenueInput.shape.endDate,
    },
    async (args) => {
      const input = AnalyzeRevenueInput.parse(args);

      const matchStage: Record<string, unknown> = {
        status: { $in: ['delivered', 'confirmed', 'preparing', 'out_for_delivery'] },
      };

      if (input.startDate ?? input.endDate) {
        matchStage['createdAt'] = {};
        if (input.startDate) {
          (matchStage['createdAt'] as Record<string, Date>)['$gte'] = new Date(
            input.startDate
          );
        }
        if (input.endDate) {
          (matchStage['createdAt'] as Record<string, Date>)['$lte'] = new Date(
            input.endDate
          );
        }
      }

      const format = GROUP_FORMATS[input.period] ?? '%Y-%m-%d';

      const results = await Order.aggregate<RevenueRow>([
        { $match: matchStage },
        {
          $group: {
            _id: {
              $dateToString: { format, date: '$createdAt' },
            },
            totalRevenue: { $sum: '$total' },
            orderCount: { $sum: 1 },
          },
        },
        {
          $project: {
            _id: 0,
            date: '$_id',
            totalRevenue: { $round: ['$totalRevenue', 3] },
            orderCount: 1,
            avgOrderValue: {
              $round: [{ $divide: ['$totalRevenue', '$orderCount'] }, 3],
            },
          },
        },
        { $sort: { date: 1 } },
      ]);

      return {
        content: [
          {
            type: 'text' as const,
            text: JSON.stringify(
              { period: input.period, rows: results.length, data: results },
              null,
              2
            ),
          },
        ],
      };
    }
  );
}
