//@ts-nocheck
import mongoose from 'mongoose';
const { Schema } = mongoose;

const DiscountSchema = new Schema({
  title: {
    type: String,
    required: true,
  },
  products: [
    {
      type: Schema.Types.ObjectId,
      ref: 'Product',
    },
  ],
  type: {
    type: String,
    enum: ['amount', 'percentage'],
  },
  value: {
    type: Number,
    required: true,
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
  },
});

export const DiscountModel = mongoose.model('Discount', DiscountSchema);
