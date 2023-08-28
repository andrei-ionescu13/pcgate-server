import { AppError } from '../../../AppError';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { ArticleRepo } from '../../articleRepo';
import { IArticleModel } from '../../model';

type Response = Either<AppError.UnexpectedError, Result<IArticleModel[]>>;

export class ListPinnedArticlesUseCase implements UseCase<undefined, Response> {
  constructor(private articleRepo: ArticleRepo) {}

  execute = async (): Promise<Response> => {
    try {
      const articles = await this.articleRepo.listPinnedArticles();

      return right(Result.ok<IArticleModel[]>(articles));
    } catch (error) {
      return left(new AppError.UnexpectedError(error));
    }
  };
}
