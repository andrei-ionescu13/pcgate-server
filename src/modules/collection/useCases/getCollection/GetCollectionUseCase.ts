import { UseCaseErrors } from '../../../../useCaseErrors';
import { NotFoundError } from '../../../../errors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UseCaseError } from '../../../../useCaseError';
import { CollectionDto } from '../../collectionMapper';
import { CollectionQueriesRepoI } from '../../repo/queries';
import { GetCollectionRequestDto } from './GetCollectionRequestDto';

export namespace GetCollectionErrors {
  export class NotFoundError extends UseCaseError {
    constructor(slug: string) {
      super(`Couldn't find a collection by slug {${slug}}.`);
    }
  }
}

type Response = Result<
  CollectionDto,
  UseCaseErrors.UnexpectedError | GetCollectionErrors.NotFoundError
>;

export class GetCollectionUseCase implements UseCase<GetCollectionRequestDto, Response> {
  constructor(private collectionQueriesRepo: CollectionQueriesRepoI) {}

  execute = async (request: GetCollectionRequestDto): Promise<Response> => {
    const { slug } = request;

    try {
      const collection = await this.collectionQueriesRepo.getCollectionBySlug(slug);
      if (!collection) {
        return Result.fail(new GetCollectionErrors.NotFoundError(slug));
      }

      return Result.ok(collection);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
