import { ArticleRepo } from '../../articleRepo';
import { ArticleModel } from '../../model';
import { ListArticleCategoriesController } from './ListArticleCategoriesController';
import { ListArticleCategoriesUseCase } from './ListArticleCategoriesUseCase';

const articleRepo = new ArticleRepo(ArticleModel);
const listArticleCategoriesUseCase = new ListArticleCategoriesUseCase(articleRepo);
export const listArticleCategoriesController = new ListArticleCategoriesController(
  listArticleCategoriesUseCase,
);
