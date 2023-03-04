import mongoose from 'mongoose';
import { ProductSchema } from '../product/model.js';
import { PromoCodeSchema } from '../promo-code/model.js';
const { Schema } = mongoose;

const AssetSchema = Schema({
  asset_id: String,
  public_id: String,
  version: Number,
  version_id: String,
  signature: String,
  width: Number,
  height: Number,
  format: String,
  resource_type: String,
  created_at: Date,
  tags: [String],
  bytes: Number,
  type: String,
  etag: String,
  placeholder: Boolean,
  url: String,
  secure_url: String,
  original_filename: String,
  api_key: String
});

const LineItemSchema = new Schema({
  product: { type: mongoose.Schema.Types.Mixed },
  productId: { type: Schema.Types.ObjectId, ref: 'product' },
  finalLinePrice: { type: Number },
  finalPrice: { type: Number },
  originalPrice: { type: Number },
  originalLinePrice: { type: Number },
  quantity: { type: Number },
  promoCodeIsApplied: {
    type: Boolean,
    default: false

  }
});

const LibraryItemSchema = new Schema({
  product: { type: mongoose.Schema.Types.Mixed },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  key: {
    type: Schema.Types.ObjectId,
    ref: 'Key',
  }
})

const CartSchema = new Schema({
  promoCodeUsed: {
    type: PromoCodeSchema,
    default: null
  },
  currency: {
    type: String,
    default: 'USD'
  },
  discounts: [{
    type: Schema.Types.ObjectId,
    ref: 'Discount',
    default: []
  }],
  itemCount: {
    type: Number,
    default: 0
  },
  items: {
    type: [LineItemSchema],
    default: []
  },
  originalTotalPrice: {
    type: Number,
    default: 0
  },
  totalDiscount: {
    type: Number,
    default: 0
  },
  totalPrice: {
    type: Number,
    default: 0
  }
});

const UserSchema = new Schema({
  avatar: {
    type: Schema.Types.Mixed,
    required: true
  },
  cart: {
    type: CartSchema,
    default: {}
  },
  library: {
    type: [LibraryItemSchema],
    default: []
  },
  email: {
    type: String,
    required: true
  },
  password: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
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
    default: []
  },
  activeOrders: {
    type: Array,
    default: []
  },
  ordersCount: {
    type: Number,
    default: 0
  },
  totalSpend: {
    type: Number,
    default: 0
  },
  reviews: [{
    type: Schema.Types.ObjectId,
    ref: 'Review',
    default: []
  }],
  promoCodes: [{ type: Schema.Types.ObjectId, ref: 'PromoCode', default: [] }],
  promoCodesUsed: [{ type: Schema.Types.ObjectId, ref: 'PromoCode', default: [] }],
  wishlist: [{
    addedAt: {
      type: Date,
      default: Date.now
    },
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product'
    }
  }],
});

const tokenSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  token: {
    type: String,
    required: true
  },
  expiresAt: {
    type: Date,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  type: { type: String, enum: ['refresh-token', 'activation-token', 'password-reset-token'] }
});

export const TokenModel = mongoose.model('Token', tokenSchema);
export const UserModel = mongoose.model('User', UserSchema);