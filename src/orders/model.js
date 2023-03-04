import mongoose from "mongoose";
import { CurrencySchema } from "../currency/model.js";
const { Schema } = mongoose;

const LineItemSchema = new Schema({
  product: { type: mongoose.Schema.Types.Mixed },
  productId: { type: Schema.Types.ObjectId, ref: 'product' },
  finalLinePrice: { type: Number },
  finalPrice: { type: Number },
  originalPrice: { type: Number },
  originalLinePrice: { type: Number },
  quantity: { type: Number },
  keys: [{ type: Schema.Types.ObjectId, ref: 'key' }]
})

const OrderSchema = new Schema({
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
    default: 'unfulfilled'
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
    default: Date.now
  },
  itemCount: {
    type: Number
  },
  originalTotalPrice: {
    type: Number,
    default: 0
  },
  totalDiscount: {
    type: Number,
    default: 0
  },
  //final
  totalPrice: {
    type: Number,
    default: 0
  },
  lineItems: [LineItemSchema],
  currency: CurrencySchema,
  discounts: [{
    type: Schema.Types.ObjectId,
    ref: 'Discount',
    default: []
  }],
})

export const OrderModel = mongoose.model('Order', OrderSchema);
