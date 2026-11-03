import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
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
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
