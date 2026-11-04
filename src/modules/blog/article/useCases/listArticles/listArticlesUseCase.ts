import { UseCaseErrors } from '../../../../../useCaseErrors';
import { Result } from '../../../../../result';
import { UseCase } from '../../../../../useCase';
import { ArticleDto } from '../../articleMapper';
import { ArticleQueriesRepoI } from '../../repo/queries';

type Response = Result<ArticleDto[], UseCaseErrors.UnexpectedError>;

export class ListArticlesUseCase implements UseCase<void, Response> {
  constructor(private articleQueriesRepo: ArticleQueriesRepoI) {}

  execute = async (): Promise<Response> => {
    try {
      const articles = await this.articleQueriesRepo.listArticles();
      return Result.ok(articles);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
