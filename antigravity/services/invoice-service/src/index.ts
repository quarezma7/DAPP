import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { z } from 'zod';

const app = express();
const PORT = process.env['INVOICE_SERVICE_PORT'] ?? 3006;

app.use(cors());
app.use(express.json());

const InvoiceSchema = z.object({
  orderNumber: z.string(),
  customerName: z.string(),
  customerPhone: z.string(),
  governorate: z.string(),
  address: z.string(),
  items: z.array(z.object({
    name: z.string(),
    price: z.number(),
    quantity: z.number(),
  })),
  subtotal: z.number(),
  deliveryFee: z.number(),
  total: z.number(),
  createdAt: z.string(),
});

// POST /invoice/generate — returns PDF buffer
app.post('/generate', async (req, res) => {
  const parsed = InvoiceSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const order = parsed.data;
  const doc = await PDFDocument.create();
  const page = doc.addPage([595, 842]); // A4
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  const { width, height } = page.getSize();
  let y = height - 60;

  // Header
  page.drawText('ANTIGRAVITY', { x: 50, y, font: bold, size: 24, color: rgb(0.83, 0.69, 0.22) });
  y -= 20;
  page.drawText('antigravity.tn | COD Payment', { x: 50, y, font, size: 10, color: rgb(0.5, 0.5, 0.5) });
  y -= 40;

  // Title
  page.drawText(`Invoice #${order.orderNumber}`, { x: 50, y, font: bold, size: 16 });
  y -= 20;
  page.drawText(`Date: ${new Date(order.createdAt).toLocaleDateString('fr-TN')}`, { x: 50, y, font, size: 11 });
  y -= 40;

  // Customer info
  page.drawText('Customer:', { x: 50, y, font: bold, size: 12 });
  y -= 18;
  page.drawText(`${order.customerName} | ${order.customerPhone}`, { x: 50, y, font, size: 11 });
  y -= 18;
  page.drawText(`${order.address}, ${order.governorate}`, { x: 50, y, font, size: 11 });
  y -= 40;

  // Items table header
  page.drawLine({ start: { x: 50, y: y + 5 }, end: { x: width - 50, y: y + 5 }, thickness: 1, color: rgb(0.8, 0.8, 0.8) });
  page.drawText('Product', { x: 50, y, font: bold, size: 11 });
  page.drawText('Qty', { x: 350, y, font: bold, size: 11 });
  page.drawText('Price (DT)', { x: 400, y, font: bold, size: 11 });
  page.drawText('Total (DT)', { x: 490, y, font: bold, size: 11 });
  y -= 20;

  // Items
  for (const item of order.items) {
    page.drawText(item.name.substring(0, 40), { x: 50, y, font, size: 10 });
    page.drawText(String(item.quantity), { x: 350, y, font, size: 10 });
    page.drawText(item.price.toFixed(3), { x: 400, y, font, size: 10 });
    page.drawText((item.price * item.quantity).toFixed(3), { x: 490, y, font, size: 10 });
    y -= 18;
  }

  y -= 10;
  page.drawLine({ start: { x: 50, y }, end: { x: width - 50, y }, thickness: 1, color: rgb(0.8, 0.8, 0.8) });
  y -= 20;

  // Totals
  page.drawText('Subtotal:', { x: 380, y, font, size: 11 });
  page.drawText(`${order.subtotal.toFixed(3)} DT`, { x: 490, y, font, size: 11 });
  y -= 18;
  page.drawText('Delivery:', { x: 380, y, font, size: 11 });
  page.drawText(`${order.deliveryFee.toFixed(3)} DT`, { x: 490, y, font, size: 11 });
  y -= 18;
  page.drawText('TOTAL:', { x: 380, y, font: bold, size: 13, color: rgb(0.83, 0.69, 0.22) });
  page.drawText(`${order.total.toFixed(3)} DT`, { x: 490, y, font: bold, size: 13, color: rgb(0.83, 0.69, 0.22) });
  y -= 40;

  page.drawText('Payment Method: Cash on Delivery (COD)', { x: 50, y, font, size: 11, color: rgb(0.3, 0.6, 0.3) });

  const pdfBytes = await doc.save();

  res.set({
    'Content-Type': 'application/pdf',
    'Content-Disposition': `attachment; filename="invoice-${order.orderNumber}.pdf"`,
    'Content-Length': pdfBytes.length,
  });
  res.end(Buffer.from(pdfBytes));
});

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'invoice-service' }));

function startServer(retries = 0): void {
  const server = app.listen(PORT, () => console.log(`[invoice-service] Running on port ${PORT}`));
  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE' && retries < 5) {
      console.warn(`[invoice-service] Port ${PORT} busy — retry ${retries + 1}/5 in 3s...`);
      setTimeout(() => startServer(retries + 1), 3000);
    } else { throw err; }
  });
}

startServer();
