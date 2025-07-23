import mongoose, { Date } from 'mongoose';
import { ProductSchema } from '../product/model';
import { PromoCodeSchema } from '../promo-code/model';
const { Schema } = mongoose;

interface LineItem {
  product: any;
  productId: any;
  finalLinePrice: any;
  finalPrice: any;
  originalPrice: any;
  originalLinePrice: any;
  quantity: any;
  promoCodeIsApplied: any;
}

interface LibraryItem {
  product: any;
  createdAt: any;
  key: any;
}

interface Cart {
  promoCodeUsed: any;
  currency: any;
  discounts: any;
  itemCount: any;
  items: any;
  originalTotalPrice: any;
  totalDiscount: any;
  totalPrice: any;
}

export interface User {
  authProvider?: string;
  avatar: any;
  cart: any;
  library: any;
  email: any;
  password: any;
  createdAt: any;
  status: any;
  previousStatus: any;
  updatedAt: any;
  orders: any;
  activeOrders: any;
  ordersCount: any;
  totalSpend: any;
  reviews: any;
  promoCodes: any;
  promoCodesUsed: any;
  wishlist: any;
}

const LineItemSchema = new Schema<LineItem>({
  product: ProductSchema,
  productId: { type: Schema.Types.ObjectId, ref: 'product' },
  finalLinePrice: { type: Number },
  finalPrice: { type: Number },
  originalPrice: { type: Number },
  originalLinePrice: { type: Number },
  quantity: { type: Number },
  promoCodeIsApplied: {
    type: Boolean,
    default: false,
  },
});

const LibraryItemSchema = new Schema<LibraryItem>({
  product: { type: mongoose.Schema.Types.Mixed },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  key: {
    type: Schema.Types.ObjectId,
    ref: 'Key',
  },
});

const CartSchema = new Schema<Cart>({
  promoCodeUsed: {
    type: PromoCodeSchema,
    default: null,
  },
  currency: {
    type: String,
    default: 'USD',
  },
  discounts: [
    {
      type: Schema.Types.ObjectId,
      ref: 'Discount',
      default: [],
    },
  ],
  itemCount: {
    type: Number,
    default: 0,
  },
  items: {
    type: [LineItemSchema],
    default: [],
  },
  originalTotalPrice: {
    type: Number,
    default: 0,
  },
  totalDiscount: {
    type: Number,
    default: 0,
  },
  totalPrice: {
    type: Number,
    default: 0,
  },
});

const UserSchema = new Schema<User>({
  authProvider: {
    type: String,
    required: false,
  },
  avatar: {
    type: Schema.Types.Mixed,
    required: true,
  },
  cart: {
    type: CartSchema,
    default: {},
  },
  library: {
    type: [LibraryItemSchema],
    default: [],
  },
  email: {
    type: String,
    required: true,
  },
  password: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['active', 'inactive', 'banned'],
    default: 'inactive',
  },
  previousStatus: {
    type: String,
    enum: ['active', 'inactive', 'banned'],
  },
  updatedAt: {
    type: Date,
  },
  orders: {
    type: Array,
    default: [],
  },
  activeOrders: {
    type: Array,
    default: [],
  },
  ordersCount: {
    type: Number,
    default: 0,
  },
  totalSpend: {
    type: Number,
    default: 0,
  },
  reviews: [
    {
      type: Schema.Types.ObjectId,
      ref: 'Review',
      default: [],
    },
  ],
  promoCodes: [{ type: Schema.Types.ObjectId, ref: 'PromoCode', default: [] }],
  promoCodesUsed: [{ type: Schema.Types.ObjectId, ref: 'PromoCode', default: [] }],
  wishlist: [
    {
      addedAt: {
        type: Date,
        default: Date.now,
      },
      product: {
        type: Schema.Types.ObjectId,
        ref: 'Product',
      },
    },
  ],
});

type Type = 'refresh-token' | 'activation-token' | 'password-reset-token';

export interface Token {
  user: any;
  token: string;
  expiresAt: Date;
  createdAt: Date;
  type: Type;
}

const tokenSchema = new Schema<Token>({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
  },
  token: {
    type: String,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  type: { type: String, enum: ['refresh-token', 'activation-token', 'password-reset-token'] },
});

export const TokenModel = mongoose.model<Token>('Token', tokenSchema);
export const UserModel = mongoose.model<User>('User', UserSchema);
