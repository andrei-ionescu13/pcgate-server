//@ts-nocheck
import mongoose from 'mongoose';
const { Schema } = mongoose;

const ExchangeRatesSchema = new Schema({
  any: {},
});

export const ExchangeRatesModel = mongoose.model('ExchangeRates', ExchangeRatesSchema);
