//@ts-nocheck
import { OrderRepo } from './OrderRepo';
import { OrderModel } from './model';
export { orderController } from './controller';
export { default as orderRoutes } from './routes';
export { orderServices } from './services';

export const orderDb = new OrderRepo(OrderModel);
