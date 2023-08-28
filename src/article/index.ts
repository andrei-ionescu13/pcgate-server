import { ArticleRepo } from './articleRepo';
import { ArticleModel } from './model';
export { default as articlesRoutes } from './routes';

export const articleRepo = new ArticleRepo(ArticleModel);
