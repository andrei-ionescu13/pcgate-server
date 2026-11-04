import { Result } from '../../../../result';
import { UseCase } from '../../../../useCase';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { DeveloperDto } from '../../developerMapper';
import { DeveloperQueriesRepoI } from '../../repo/queries';

type Response = Result<DeveloperDto[], UseCaseErrors.UnexpectedError>;

export class ListDevelopersUseCase implements UseCase<void, Response> {
  constructor(private developerRepo: DeveloperQueriesRepoI) {}

  execute = async (): Promise<Response> => {
    try {
      const developers = await this.developerRepo.listDevelopers();
      return Result.ok(developers);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
