import { CurrencyDb } from './db.js';
import { CurrencyModel } from './model.js';
export { currencyController } from './controller.js';
export { default as currencyRoutes } from './routes.js';
export { currencyServices } from './services.js';

export const currencyDb = new CurrencyDb(CurrencyModel);
