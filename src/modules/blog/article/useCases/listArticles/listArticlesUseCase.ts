import { UseCaseErrors } from '../../../../../useCaseErrors';
import { Result } from '../../../../../result';
import { UseCase } from '../../../../../use-case';
import { ArticleDto } from '../../articleMapper';
import { IArticleRepo } from '../../articleRepo';
import { ArticleDoc } from '../../model';
import { ArticleQueriesRepoI } from '../../repo/queries';
import { ListArticlesRequestDto } from './listArticlesRequestDto';

type Response = Result<ArticleDto[], UseCaseErrors.UnexpectedError>;

export class ListArticlesUseCase implements UseCase<ListArticlesRequestDto, Response> {
  constructor(private articleQueriesRepo: ArticleQueriesRepoI) {}
  execute = async (request: ListArticlesRequestDto): Promise<Response> => {
    try {
      const articles = await this.articleQueriesRepo.listArticles();
      return Result.ok(articles);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
