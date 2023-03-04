import { OrderDb } from './db.js';
import { OrderModel } from './model.js';
export { orderController } from './controller.js';
export { default as orderRoutes } from './routes.js';
export { orderServices } from './services.js';

export const orderDb = new OrderDb(OrderModel)
