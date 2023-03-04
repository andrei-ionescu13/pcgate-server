import { PlatformDb } from './db.js';
import { PlatformModel } from './model.js';
export { platformController } from './controller.js';
export { default as platformRoutes } from './routes.js';
export { platformServices } from './services.js';

export const platformDb = new PlatformDb(PlatformModel)
