import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { DeveloperDto } from '../../developerMapper';
import { DeveloperQueriesRepoI } from '../../repo/queries';
import { GetDeveloperBySlugRequestDto } from './getDeveloperBySlugRequestDto';

type Response = Result<DeveloperDto, UseCaseErrors.UnexpectedError>;

export class GetDeveloperBySlugUseCase implements UseCase<GetDeveloperBySlugRequestDto, Response> {
  constructor(private developerRepo: DeveloperQueriesRepoI) {}

  execute = async (request: GetDeveloperBySlugRequestDto): Promise<Response> => {
    const { slug } = request;

    try {
      const developer = await this.developerRepo.getDeveloperBySlug(slug);
      const found = !!developer;

      if (!found) {
        return Result.fail(new UseCaseErrors.NotFound('Developer not found'));
      }

      return Result.ok(developer);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
