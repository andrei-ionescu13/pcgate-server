import mongoose from 'mongoose';
import { CurrencySchema } from '../currency/model';
import { Product } from '../product/model';
const { Schema } = mongoose;

type Status = 'open' | 'archived' | 'canceled';
type PaymentStatus = 'authorized' | 'paid' | 'pending' | 'refunded' | 'expired';
type FulfillmentStatus = 'fulfilled' | 'unfulfilled' | 'partially fulfilled';

interface LineItem {
  product: Product;
  productId: any;
  finalLinePrice: number;
  finalPrice: number;
  originalPrice: number;
  originalLinePrice: number;
  quantity: number;
  keys: any;
}

export interface Order {
  status: Status;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  orderNumber: string;
  email: string;
  customer: any;
  createdAt: Date;
  itemCount: number;
  originalTotalPrice: number;
  totalDiscount: number;
  totalPrice: number;
  lineItems: LineItem[];
  discounts: any;
  currency: {
    name: string;
    code: string;
    symbol: string;
  };
}

const LineItemSchema = new Schema<LineItem>({
  product: { type: mongoose.Schema.Types.Mixed },
  productId: { type: Schema.Types.ObjectId, ref: 'product' },
  finalLinePrice: { type: Number },
  finalPrice: { type: Number },
  originalPrice: { type: Number },
  originalLinePrice: { type: Number },
  quantity: { type: Number },
  keys: [{ type: Schema.Types.ObjectId, ref: 'key' }],
});

const OrderSchema = new Schema<Order>({
  status: {
    type: String,
    enum: ['open', 'archived', 'canceled'],
    default: 'open',
  },
  paymentStatus: {
    type: String,
    enum: ['authorized', 'paid', 'pending', 'refunded', 'expired'],
    default: 'pending',
  },
  fulfillmentStatus: {
    type: String,
    enum: ['fulfilled', 'unfulfilled', 'partially fulfilled'],
    default: 'unfulfilled',
  },
  orderNumber: {
    type: String,
  },
  email: {
    type: String,
  },
  customer: { type: Schema.Types.ObjectId, ref: 'User' },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  itemCount: {
    type: Number,
  },
  originalTotalPrice: {
    type: Number,
    default: 0,
  },
  totalDiscount: {
    type: Number,
    default: 0,
  },
  //final
  totalPrice: {
    type: Number,
    default: 0,
  },
  lineItems: [LineItemSchema],
  currency: {
    name: {
      type: String,
      required: true,
    },
    code: {
      type: String,
      required: true,
    },
    symbol: {
      type: String,
      required: true,
    },
  },
  discounts: [
    {
      type: Schema.Types.ObjectId,
      ref: 'Discount',
      default: [],
    },
  ],
});

export const OrderModel = mongoose.model<Order>('Order', OrderSchema);
