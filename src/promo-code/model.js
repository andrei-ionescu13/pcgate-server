import mongoose from "mongoose";
const { Schema } = mongoose;

export const PromoCodeSchema = new Schema({
  code: {
    type: String,
    required: true
  },
  userSelection: {
    type: String,
    enum: ['general', 'selected'],
  },
  products: [{
    type: Schema.Types.ObjectId,
    ref: 'Product'
  }],
  users: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  type: {
    type: String,
    enum: ['amount', 'percentage'],
  },
  productSelection: {
    type: String,
    enum: ['general', 'selected'],
  },
  value: {
    type: Number,
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
  }
});

export const PromoCodeModel = mongoose.model('PromoCode', PromoCodeSchema);
