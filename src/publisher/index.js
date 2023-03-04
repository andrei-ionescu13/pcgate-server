import { PublisherDb } from './db.js';
import { PublisherModel } from './model.js';
export { publisherController } from './controller.js';
export { default as publisherRoutes } from './routes.js';
export { publisherServices } from './services.js';

export const publisherDb = new PublisherDb(PublisherModel)
