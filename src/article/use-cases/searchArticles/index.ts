import { ArticleRepo } from '../../articleRepo';
import { ArticleModel } from '../../model';
import { SearchArticlesUseCase } from './SearchArticlesUseCase';
import { SearchArticlesController } from './SearchArticlesController';

const articleRepo = new ArticleRepo(ArticleModel);
export const searchArticlesUseCase = new SearchArticlesUseCase(articleRepo);
export const searchArticlesController = new SearchArticlesController(searchArticlesUseCase);
