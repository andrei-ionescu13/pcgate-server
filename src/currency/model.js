import mongoose from "mongoose";
const { Schema } = mongoose;

export const CurrencySchema = new Schema({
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
  }
});

export const CurrencyModel = mongoose.model('Currency', CurrencySchema);
