import mongoose, { Document, Model, Schema } from 'mongoose';

// ─── Interfaces ───────────────────────────────────────────────────────────────

export interface IAddress {
  label: string;
  governorate: string;
  street: string;
  isDefault: boolean;
}

export interface IUser extends Document {
  name: string;
  phone: string;
  email?: string;
  passwordHash: string;
  role: 'customer' | 'admin';
  addresses: IAddress[];
  createdAt: Date;
  updatedAt: Date;
}

// ─── Sub-schemas ──────────────────────────────────────────────────────────────

const AddressSchema = new Schema<IAddress>(
  {
    label: { type: String, required: true, trim: true },
    governorate: { type: String, required: true },
    street: { type: String, required: true, trim: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: false }
);

// ─── Main Schema ──────────────────────────────────────────────────────────────

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: [/^[2459]\d{7}$/, 'Invalid Tunisian phone number'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email address'],
    },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ['customer', 'admin'] as const,
      default: 'customer',
    },
    addresses: { type: [AddressSchema], default: [] },
  },
  { timestamps: true }
);

// ─── Indexes ──────────────────────────────────────────────────────────────────

UserSchema.index({ phone: 1 }, { unique: true });
UserSchema.index({ email: 1 }, { sparse: true });
UserSchema.index({ role: 1 });

// ─── Model ────────────────────────────────────────────────────────────────────

export const User: Model<IUser> =
  mongoose.models['User'] ?? mongoose.model<IUser>('User', UserSchema);
