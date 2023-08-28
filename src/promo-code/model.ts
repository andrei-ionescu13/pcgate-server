import mongoose from 'mongoose';
const { Schema } = mongoose;

type UserSelection = 'general' | 'selected';
type ProductSelection = 'general' | 'selected';
type Type = 'amount' | 'percentage';

export interface Promocode {
  code: string;
  userSelection: UserSelection;
  products: string[];
  users: string[];
  type: Type;
  productSelection: ProductSelection;
  value: number;
  startDate: Date;
  endDate?: Date;
}

export const PromoCodeSchema = new Schema<Promocode>({
  code: {
    type: String,
    required: true,
  },
  userSelection: {
    type: String,
    enum: ['general', 'selected'],
  },
  products: [
    {
      type: Schema.Types.ObjectId,
      ref: 'Product',
    },
  ],
  users: [
    {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  ],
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

export const PromoCodeModel = mongoose.model<Promocode>('PromoCode', PromoCodeSchema);
