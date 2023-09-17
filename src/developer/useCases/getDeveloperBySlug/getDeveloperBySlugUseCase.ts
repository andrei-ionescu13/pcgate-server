import { AppError } from '../../../AppError';
import { Either, Result, left, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { DeveloperRepoI } from '../../developerRepo';
import { GetDeveloperBySlugRequestDto } from './getDeveloperBySlugRequestDto';

type Response = Either<AppError.UnexpectedError | AppError.NotFound, Result<any>>;

export class GetDeveloperBySlugUseCase implements UseCase<GetDeveloperBySlugRequestDto, Response> {
  constructor(private developerRepo: DeveloperRepoI) {}

  execute = async (request: GetDeveloperBySlugRequestDto): Promise<Response> => {
    const { slug } = request;

    try {
      const developer = await this.developerRepo.getDeveloperBySlug(slug);
      const found = !!developer;

      if (!found) {
        return left(new AppError.NotFound('Developer not found'));
      }

      return right(Result.ok(developer));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
