import { AppError } from '../../../AppError';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { ArticleRepo } from '../../articleRepo';
import { ListArticleCategoriesRequestDto } from './ListArticleCategoriesRequestDto';

type Response = Either<AppError.UnexpectedError, Result<string[]>>;

export class ListArticleCategoriesUseCase implements UseCase<undefined, Response> {
  constructor(private articleRepo: ArticleRepo) {}

  execute = async (): Promise<Response> => {
    try {
      const categories = await this.articleRepo.listArticleCategories();
      return right(Result.ok<string[]>(categories));
    } catch (error) {
      return left(new AppError.UnexpectedError(error));
    }
  };
}
