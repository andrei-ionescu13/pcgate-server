import { AppError } from '../../../AppError';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { Publisher } from '../../model';
import { PublisherRepo } from '../../PublisherRepo';

type Response = Either<AppError.UnexpectedError, Result<Publisher[]>>;

export class ListPublishersUseCase implements UseCase<undefined, Response> {
  constructor(private publisherRepo: PublisherRepo) {}

  execute = async (): Promise<Response> => {
    try {
      const publishers = await this.publisherRepo.listPublishers();

      return right(Result.ok<Publisher[]>(publishers));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
