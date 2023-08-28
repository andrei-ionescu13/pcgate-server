//@ts-nocheck
import { PromocodeRepo } from './PromocodeRepo';
import { PromoCodeModel } from './model';
export { promoCodeController } from './controller';
export { default as promoCodeRoutes } from './routes';

export const promoCodeDb = new PromocodeRepo(PromoCodeModel);
