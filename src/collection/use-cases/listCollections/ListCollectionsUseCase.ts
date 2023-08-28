import { AppError } from '../../../AppError';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { CollectionRepo } from '../../CollectionRepo';
import { Collection } from '../../model';
import { ListCollectionsRequestDto } from './ListCollectionsRequestDto';

type Response = Either<AppError.UnexpectedError, Result<Collection[]>>;

export class ListCollectionsUseCase implements UseCase<undefined, Response> {
  constructor(private collectionRepo: CollectionRepo) {}

  execute = async (): Promise<Response> => {
    try {
      const collections = await this.collectionRepo.listCollections();

      return right(Result.ok<Collection[]>(collections));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
