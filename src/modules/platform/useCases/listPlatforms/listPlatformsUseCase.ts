import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { PlatformDto } from '../../platformMapper';
import { PlatformQueriesRepoI } from '../../repo/queries';

type Response = Result<PlatformDto[], UseCaseErrors.UnexpectedError>;

export class ListPlatformsUseCase implements UseCase<undefined, Response> {
  constructor(private PlatformQueriesRepo: PlatformQueriesRepoI) {}

  execute = async (): Promise<Response> => {
    try {
      const platforms = await this.PlatformQueriesRepo.listPlatforms();
      return Result.ok(platforms);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
