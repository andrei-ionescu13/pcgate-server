import mongoose from "mongoose";
const { Schema } = mongoose;

const UserSchema = new Schema({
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
  reviews: [{ type: Schema.Types.ObjectId, ref: 'Review', default: [] }],
})

export const UserModel = mongoose.model('asdasd', UserSchema);
