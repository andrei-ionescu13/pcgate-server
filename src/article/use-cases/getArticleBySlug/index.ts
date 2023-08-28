import { ArticleRepo } from '../../articleRepo';
import { ArticleModel } from '../../model';
import { GetArticleBySlugUseCase } from './GetArticleBySlugUseCase';
import { GetArticleBySlugController } from './GetArticleBySlugController';

const articleRepo = new ArticleRepo(ArticleModel);
export const getArticleBySlugUseCase = new GetArticleBySlugUseCase(articleRepo);
export const getArticleBySlugController = new GetArticleBySlugController(getArticleBySlugUseCase);
