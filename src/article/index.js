import { ArticleDb } from './db.js';
import { ArticleModel } from './model.js';
export { articleController } from './controller.js';
export { articleServices } from './services.js';
export { default as articlesRoutes } from './routes.js';

export const articleDb = new ArticleDb(ArticleModel)
