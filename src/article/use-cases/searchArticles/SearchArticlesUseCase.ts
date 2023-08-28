import { AppError } from '../../../AppError';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { IArticleRepo } from '../../articleRepo';
import { IArticleModel } from '../../model';
import { SearchArticlesRequestDto } from './SearchArticlesRequestDto';

export namespace SearchArticlesErrors {}

type Response = Either<
  AppError.UnexpectedError,
  Result<{
    articles: IArticleModel[];
    count: number;
  }>
>;

export class SearchArticlesUseCase implements UseCase<SearchArticlesRequestDto, Response> {
  constructor(private articleRepo: IArticleRepo) {
    this.articleRepo = articleRepo;
  }

  execute = async (request: SearchArticlesRequestDto): Promise<Response> => {
    try {
      const articles = await this.articleRepo.searchArticles(request);
      const count = await this.articleRepo.getArticlesCount(request);

      return right(
        Result.ok<{
          articles: IArticleModel[];
          count: number;
        }>({ articles, count }),
      );
    } catch (error) {
      return left(new AppError.UnexpectedError(error));
    }
  };
}
