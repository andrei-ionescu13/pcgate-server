import { AppError } from '../../../AppError';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { IArticleRepo } from '../../articleRepo';
import { IArticleModel } from '../../model';
import { GetArticleBySlugRequestDto } from './GetArticleBySlugRequestDto';

export namespace GetPostBySlugErrors {
  export class PostNotFoundError extends Result<UseCaseError> {
    constructor(slug: string) {
      super(false, {
        message: `Couldn't find a post by slug {${slug}}.`,
      } as UseCaseError);
    }
  }
}

type Response = Either<
  GetPostBySlugErrors.PostNotFoundError | AppError.UnexpectedError,
  Result<IArticleModel>
>;

export class GetArticleBySlugUseCase
  implements UseCase<GetArticleBySlugRequestDto, Promise<Response>>
{
  constructor(private articleRepo: IArticleRepo) {
    this.articleRepo = articleRepo;
  }

  execute = async (request: GetArticleBySlugRequestDto): Promise<Response> => {
    const { slug } = request;

    try {
      const article = await this.articleRepo.getArticleBySlug(slug);
      const found = !!article;

      if (!found) {
        return left(new GetPostBySlugErrors.PostNotFoundError(slug));
      }

      return right(Result.ok<IArticleModel>(article));
    } catch (error) {
      return left(new AppError.UnexpectedError(error));
    }
  };
}
