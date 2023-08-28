//@ts-nocheck
import mongoose from 'mongoose';
const { Schema } = mongoose;

export interface Currency {
  name: string;
  code: string;
  symbol: string;
}

export const CurrencySchema = new Schema<Currency>({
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
});

export const CurrencyModel = mongoose.model<Currency>('Currency', CurrencySchema);
