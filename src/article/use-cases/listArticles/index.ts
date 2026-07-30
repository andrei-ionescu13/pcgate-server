import { ArticleRepo } from '../../articleRepo';
import { ArticleModel } from '../../model';
import { ListArticlesController } from './listArticlesController';
import { ListArticlesUseCase } from './listArticlesUseCase';

const articleRepo = new ArticleRepo(ArticleModel);
const listArticlesUseCase = new ListArticlesUseCase(articleRepo);
export const listArticlesController = new ListArticlesController(listArticlesUseCase);
