import { AppError } from '../../../AppError';
import { NotFoundError } from '../../../errors';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { CollectionRepo } from '../../CollectionRepo';
import { Collection } from '../../model';
import { GetCollectionRequestDto } from './GetCollectionRequestDto';

export namespace GetCollectionErrors {
  export class NotFoundError extends Result<UseCaseError> {
    constructor(slug: string) {
      super(false, {
        message: `Couldn't find a collection by slug {${slug}}.`,
      } as UseCaseError);
    }
  }
}

type Response = Either<
  AppError.UnexpectedError | GetCollectionErrors.NotFoundError,
  Result<Collection>
>;

export class GetCollectionUseCase implements UseCase<GetCollectionRequestDto, Response> {
  constructor(private collectionRepo: CollectionRepo) {}

  execute = async (request: GetCollectionRequestDto): Promise<Response> => {
    const { slug } = request;

    try {
      const collection = await this.collectionRepo.getCollectionBySlug(slug);
      const found = !!collection;

      if (!found) {
        return left(new GetCollectionErrors.NotFoundError(slug));
      }

      return right(Result.ok<Collection>(collection));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
