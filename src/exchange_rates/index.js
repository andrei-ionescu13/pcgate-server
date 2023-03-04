import { ExchangeRatesDb } from './db.js';
import { ExchangeRatesModel } from './model.js';

export const exchangeRatesDb = new ExchangeRatesDb(ExchangeRatesModel);
