import { UseCaseErrors } from '../../../../../useCaseErrors';
import { Result } from '../../../../../result';
import { UseCase } from '../../../../../use-case';
import { ArticleDto } from '../../articleMapper';
import { IArticleRepo } from '../../articleRepo';
import { ArticleQueriesRepoI } from '../../repo/queries';
import { SearchArticlesRequestDto } from './SearchArticlesRequestDto';

type Response = Result<{ articles: ArticleDto[]; count: number }, UseCaseErrors.UnexpectedError>;

export class SearchArticlesUseCase implements UseCase<SearchArticlesRequestDto, Response> {
  constructor(private articleQueriesRepo: ArticleQueriesRepoI) {}

  execute = async (request: SearchArticlesRequestDto): Promise<Response> => {
    try {
      const result = await this.articleQueriesRepo.searchArticles(request);
      return Result.ok(result);
    } catch (error) {
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
