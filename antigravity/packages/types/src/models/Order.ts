import mongoose, { Document, Model, Schema, Types } from 'mongoose';

// ─── Enums ────────────────────────────────────────────────────────────────────

export const TUNISIAN_GOVERNORATES = [
  'Tunis',
  'Ariana',
  'Ben Arous',
  'Manouba',
  'Nabeul',
  'Zaghouan',
  'Bizerte',
  'Béja',
  'Jendouba',
  'Kef',
  'Siliana',
  'Sousse',
  'Monastir',
  'Mahdia',
  'Sfax',
  'Kairouan',
  'Kasserine',
  'Sidi Bouzid',
  'Gabès',
  'Medenine',
  'Tataouine',
  'Gafsa',
  'Tozeur',
  'Kebili',
] as const;

export type TunisianGovernorate = (typeof TUNISIAN_GOVERNORATES)[number];

export const ORDER_STATUSES = [
  'pending',
  'confirmed',
  'preparing',
  'out_for_delivery',
  'delivered',
  'failed',
  'cancelled',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

// ─── Interfaces ───────────────────────────────────────────────────────────────

export interface IOrderItem {
  productId: Types.ObjectId;
  name: string;
  price: number;
  quantity: number;
}

export interface IStatusHistoryEntry {
  status: OrderStatus;
  timestamp: Date;
  note?: string;
}

export interface IOrder extends Document {
  orderNumber: string;
  userId?: Types.ObjectId | null;
  customerName: string;
  customerPhone: string;
  governorate: TunisianGovernorate;
  address: string;
  deliveryTimePreference: 'morning' | 'afternoon';
  items: IOrderItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  statusHistory: IStatusHistoryEntry[];
  carrier?: string;
  trackingNumber?: string;
  deliveryNotes?: string;
  adminNotes?: string;
  whatsappSent: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Sub-schemas ──────────────────────────────────────────────────────────────

const OrderItemSchema = new Schema<IOrderItem>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const StatusHistorySchema = new Schema<IStatusHistoryEntry>(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    timestamp: { type: Date, default: Date.now },
    note: { type: String },
  },
  { _id: false }
);

// ─── Order Number Generator ───────────────────────────────────────────────────

function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `AG-${timestamp}-${random}`;
}

// ─── Main Schema ──────────────────────────────────────────────────────────────

const OrderSchema = new Schema<IOrder>(
  {
    orderNumber: {
      type: String,
      unique: true,
      default: generateOrderNumber,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    customerName: { type: String, required: true, trim: true },
    customerPhone: {
      type: String,
      required: true,
      trim: true,
      match: [/^[2459]\d{7}$/, 'Invalid Tunisian phone number'],
    },
    governorate: {
      type: String,
      enum: TUNISIAN_GOVERNORATES,
      required: true,
    },
    address: { type: String, required: true, trim: true },
    deliveryTimePreference: {
      type: String,
      enum: ['morning', 'afternoon'] as const,
      required: true,
    },
    items: { type: [OrderItemSchema], required: true, default: [] },
    subtotal: { type: Number, required: true, min: 0 },
    deliveryFee: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: 'pending',
    },
    statusHistory: { type: [StatusHistorySchema], default: [] },
    carrier: { type: String, trim: true },
    trackingNumber: { type: String, trim: true },
    deliveryNotes: { type: String },
    adminNotes: { type: String },
    whatsappSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────

OrderSchema.index({ orderNumber: 1 }, { unique: true });
OrderSchema.index({ status: 1 });
OrderSchema.index({ customerPhone: 1 });
OrderSchema.index({ userId: 1 });
OrderSchema.index({ governorate: 1 });
OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });

// ─── Model ────────────────────────────────────────────────────────────────────

export const Order: Model<IOrder> =
  mongoose.models['Order'] ?? mongoose.model<IOrder>('Order', OrderSchema);
