import { ArticleRepo } from '../../articleRepo';
import { SearchArticlesUseCase } from './SearchArticlesUseCase';
import { SearchArticlesController } from './SearchArticlesController';
import { Mongo } from '../../../../../mongo';
import { ArticleQueriesRepo } from '../../repo/queries';

const articleQueriesRepo = new ArticleQueriesRepo(Mongo.getCollection('articles'));
export const searchArticlesUseCase = new SearchArticlesUseCase(articleQueriesRepo);
export const searchArticlesController = new SearchArticlesController(searchArticlesUseCase);
