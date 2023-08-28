//@ts-nocheck
import { ExchangeRatesRepo } from './ExchangeRatesRepo';
import { ExchangeRatesModel } from './model';

export const exchangeRatesDb = new ExchangeRatesRepo(ExchangeRatesModel);
