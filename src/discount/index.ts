//@ts-nocheck
import { DiscountDb } from './db';
import { DiscountModel } from './model';
export { discountController } from './controller';
export { default as discountRoutes } from './routes';

export const discountDb = new DiscountDb(DiscountModel);
