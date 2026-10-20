import { UseCaseErrors } from '../../../../../useCaseErrors';
import { Result } from '../../../../../result';
import { UseCase } from '../../../../../use-case';
import { UseCaseError } from '../../../../../useCaseError';
import { ArticleDto } from '../../articleMapper';
import { ArticleQueriesRepoI } from '../../repo/queries';
import { GetArticleBySlugRequestDto } from './GetArticleBySlugRequestDto';

export namespace GetPostBySlugErrors {
  export class PostNotFoundError extends UseCaseError {
    constructor(slug: string) {
      super(`Couldn't find a post by slug {${slug}}.`);
    }
  }
}

type Response = Result<
  ArticleDto,
  GetPostBySlugErrors.PostNotFoundError | UseCaseErrors.UnexpectedError
>;

export class GetArticleBySlugUseCase
  implements UseCase<GetArticleBySlugRequestDto, Promise<Response>>
{
  constructor(private articleQueriesRepo: ArticleQueriesRepoI) {}

  execute = async (request: GetArticleBySlugRequestDto): Promise<Response> => {
    const { slug } = request;

    try {
      const article = await this.articleQueriesRepo.getArticleBySlug(slug);
      const found = !!article;

      if (!found) {
        return Result.fail(new GetPostBySlugErrors.PostNotFoundError(slug));
      }

      return Result.ok(article);
    } catch (error) {
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
