import { KeysDb } from './db.js';
import { KeyModel } from './model.js';
export { KeyModel } from './model.js';
export { keysController } from './controller.js';
export { keyServices } from './services.js';
export { default as keysRoutes } from './routes.js';

export const keyDb = new KeysDb(KeyModel)
