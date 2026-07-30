import { AppError } from '../../../AppError';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { IArticleRepo } from '../../articleRepo';
import { Article } from '../../model';
import { ListArticlesRequestDto } from './listArticlesRequestDto';

type Response = Either<AppError.UnexpectedError, Result<Article[]>>;

export class ListArticlesUseCase implements UseCase<ListArticlesRequestDto, Response> {
  constructor(private articleRepo: IArticleRepo) {
    this.articleRepo = articleRepo;
  }
  execute = async (request: ListArticlesRequestDto): Promise<Response> => {
    try {
      const articles = await this.articleRepo.listArticles();
      return right(Result.ok<Article[]>(articles));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
