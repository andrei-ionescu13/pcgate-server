import { AppError } from '../../../AppError';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { Product } from '../../model';
import { ProductRepo } from '../../ProductRepo';

type Response = Either<AppError.UnexpectedError, Result<Product[]>>;

export class ListNewReleasesUseCase implements UseCase<undefined, Response> {
  constructor(private productRepo: ProductRepo) {}

  execute = async (): Promise<Response> => {
    try {
      const products = await this.productRepo.listNewReleases();
      return right(Result.ok<Product[]>(products));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
