import { currencyServices } from './index.js';

export const currencyController = {
  listCurrencies: async (req, res, next) => {
    try {
      const currencys = await currencyServices.listCurrencys()
      res.json(currencys)
    } catch (error) {
      next(error)
    }
  },
};