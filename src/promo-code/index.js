import { PromoCodeDb } from './db.js';
import { PromoCodeModel } from './model.js';
export { promoCodeController } from './controller.js';
export { default as promoCodeRoutes } from './routes.js';

export const promoCodeDb = new PromoCodeDb(PromoCodeModel)
