import { DiscountDb } from './db.js';
import { DiscountModel } from './model.js';
export { discountController } from './controller.js';
export { default as discountRoutes } from './routes.js';

export const discountDb = new DiscountDb(DiscountModel)
