import { AppError } from '../../../AppError';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { IArticleRepo } from '../../articleRepo';
import { SearchArticlesRequestDto } from './SearchArticlesRequestDto';

export namespace SearchArticlesErrors {}

type Response = Either<AppError.UnexpectedError, any>;

export class SearchArticlesUseCase implements UseCase<SearchArticlesRequestDto, Response> {
  constructor(private articleRepo: IArticleRepo) {
    this.articleRepo = articleRepo;
  }

  execute = async (request: SearchArticlesRequestDto): Promise<Response> => {
    try {
      const result = await this.articleRepo.searchArticles(request);
      console.log(result);

      return right(Result.ok(result));
    } catch (error) {
      return left(new AppError.UnexpectedError(error));
    }
  };
}
