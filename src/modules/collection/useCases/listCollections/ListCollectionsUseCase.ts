import { UseCaseErrors } from '../../../../AppError';
import { Result } from '../../../../Result';
import { UseCase } from '../../../../use-case';
import { CollectionDto } from '../../collectionMapper';
import { CollectionQueriesRepoI } from '../../repo/queries';

type Response = Result<CollectionDto[], UseCaseErrors.UnexpectedError>;

export class ListCollectionsUseCase implements UseCase<undefined, Response> {
  constructor(private collectionQueriesRepo: CollectionQueriesRepoI) {}

  execute = async (): Promise<Response> => {
    try {
      const collections = await this.collectionQueriesRepo.listCollections();
      return Result.ok(collections);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
