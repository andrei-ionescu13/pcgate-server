import { ArticleRepo } from '../../articleRepo';
import { ArticleModel } from '../../model';
import { ListPopularTagsController } from './ListPopularTagsController';
import { ListPopularTagsUseCase } from './ListPopularTagsUseCase';

const articleRepo = new ArticleRepo(ArticleModel);
const listPopularTagsUseCase = new ListPopularTagsUseCase(articleRepo);
export const listPopularTagsController = new ListPopularTagsController(listPopularTagsUseCase);
