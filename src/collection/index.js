import { CollectionDb } from './db.js';
import { CollectionModel } from './model.js';
export { collectionController } from './controller.js';
export { collectionServices } from './services.js';
export { default as collectionsRoutes } from './routes.js';

export const collectionDb = new CollectionDb(CollectionModel)
