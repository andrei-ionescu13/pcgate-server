import { AppError } from '../../../AppError';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { ArticleRepo } from '../../articleRepo';

type Response = Either<AppError.UnexpectedError, Result<string[]>>;

export class ListPopularTagsUseCase implements UseCase<undefined, Response> {
  constructor(private articleRepo: ArticleRepo) {}

  execute = async (): Promise<Response> => {
    try {
      const tags = await this.articleRepo.listPopularTags();
      return right(Result.ok(tags));
    } catch (error) {
      return left(new AppError.UnexpectedError(error));
    }
  };
}
