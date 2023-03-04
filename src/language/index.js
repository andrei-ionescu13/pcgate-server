import { LanguageDb } from './db.js';
import { LanguageModel } from './model.js';
export { languageController } from './controller.js';
export { default as languageRoutes } from './routes.js';
export { languageServices } from './services.js';

export const languageDb = new LanguageDb(LanguageModel)
