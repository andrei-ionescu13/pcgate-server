import { CollectionRepo } from './CollectionRepo';
import { CollectionModel } from './model';
export { collectionServices } from './services';
export { default as collectionsRoutes } from './routes';

export const collectionDb = new CollectionRepo(CollectionModel);
