import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { PublisherDto } from '../../publisherMapper';
import { PublisherQueriesRepo } from '../../repo/queries';

type Response = Result<PublisherDto[], UseCaseErrors.UnexpectedError>;

export class ListPublishersUseCase implements UseCase<undefined, Response> {
  constructor(private publisherQueriesRepo: PublisherQueriesRepo) {}

  execute = async (): Promise<Response> => {
    try {
      const publishers = await this.publisherQueriesRepo.listPublishers();
      return Result.ok(publishers);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
