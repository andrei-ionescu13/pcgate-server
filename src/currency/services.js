import { currencyDb } from './index.js';

const listCurrencys = () => currencyDb.listCurrencies();

export const currencyServices = {
  listCurrencys,
}