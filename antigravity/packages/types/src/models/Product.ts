import mongoose, { Document, Model, Schema } from 'mongoose';

// ─── Interfaces ───────────────────────────────────────────────────────────────

export interface IBilingualText {
  ar: string;
  fr: string;
}

export interface IProduct extends Document {
  name: IBilingualText;
  slug: string;
  description: IBilingualText;
  price: number;
  images: string[];
  category: string;
  sku: string;
  currentStock: number;
  reservedStock: number;
  isActive: boolean;
  soldCount: number;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Sub-schemas ──────────────────────────────────────────────────────────────

const BilingualTextSchema = new Schema<IBilingualText>(
  {
    ar: { type: String, required: true, trim: true },
    fr: { type: String, required: true, trim: true },
  },
  { _id: false }
);

// ─── Main Schema ──────────────────────────────────────────────────────────────

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: BilingualTextSchema, required: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    description: { type: BilingualTextSchema, required: true },
    price: { type: Number, required: true, min: 0 },
    images: { type: [String], default: [] },
    category: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true, trim: true },
    currentStock: { type: Number, required: true, min: 0, default: 0 },
    reservedStock: { type: Number, required: true, min: 0, default: 0 },
    isActive: { type: Boolean, default: true },
    soldCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────

ProductSchema.index({ slug: 1 }, { unique: true });
ProductSchema.index({ sku: 1 }, { unique: true });
ProductSchema.index({ category: 1 });
ProductSchema.index({ isActive: 1 });
ProductSchema.index({ soldCount: -1 });
ProductSchema.index({ price: 1 });
ProductSchema.index({ createdAt: -1 });

// ─── Virtual ──────────────────────────────────────────────────────────────────

ProductSchema.virtual('availableStock').get(function (this: IProduct) {
  return Math.max(0, this.currentStock - this.reservedStock);
});

// ─── Model ────────────────────────────────────────────────────────────────────

export const Product: Model<IProduct> =
  mongoose.models['Product'] ??
  mongoose.model<IProduct>('Product', ProductSchema);
