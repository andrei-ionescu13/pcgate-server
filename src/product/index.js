import { ProductDb } from './db.js';
import { ProductModel } from './model.js';
export { productController as productsController } from './controller.js';
export { default as productRoutes } from './routes.js';
export { productServices } from './services.js';

export const productDb = new ProductDb(ProductModel)
