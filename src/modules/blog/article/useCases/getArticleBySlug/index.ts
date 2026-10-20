import { ArticleRepo } from '../../articleRepo';
import { GetArticleBySlugUseCase } from './GetArticleBySlugUseCase';
import { GetArticleBySlugController } from './GetArticleBySlugController';
import { ArticleQueriesRepo } from '../../repo/queries';
import { Mongo } from '../../../../../mongo';

const aricleQueriesRepo = new ArticleQueriesRepo(Mongo.getCollection('articles'));
export const getArticleBySlugUseCase = new GetArticleBySlugUseCase(aricleQueriesRepo);
export const getArticleBySlugController = new GetArticleBySlugController(getArticleBySlugUseCase);
