import { Mongo } from '../../../../../mongo';
import { ArticleRepo } from '../../articleRepo';
import { ArticleQueriesRepo } from '../../repo/queries';
import { ListArticlesController } from './listArticlesController';
import { ListArticlesUseCase } from './listArticlesUseCase';

const articleQueriesRepo = new ArticleQueriesRepo(Mongo.getCollection('articles'));
const listArticlesUseCase = new ListArticlesUseCase(articleQueriesRepo);
export const listArticlesController = new ListArticlesController(listArticlesUseCase);
