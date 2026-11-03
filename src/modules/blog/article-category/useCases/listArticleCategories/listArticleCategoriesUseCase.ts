import { UseCaseErrors } from '../../../../../useCaseErrors';
import { Result } from '../../../../../result';
import { UseCase } from '../../../../../use-case';
import { UseCaseError } from '../../../../../useCaseError';
import { ArticleCategoryDto } from '../../articleCategoryMapper';
import { ArticleCategoryQueriesRepoI } from '../../repo/queries';
import { ListArticleCategoriesRequestDto } from './listArticleCategoriesRequestDto';

type Response = Result<ArticleCategoryDto[], UseCaseErrors.UnexpectedError>;

export class ListArticleCategoriesUseCase
  implements UseCase<ListArticleCategoriesRequestDto, Response>
{
  constructor(private articleCategoryRepo: ArticleCategoryQueriesRepoI) {}

  execute = async (): Promise<Response> => {
    try {
      const articleCategories = await this.articleCategoryRepo.listArticleCategories();
      return Result.ok(articleCategories);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
