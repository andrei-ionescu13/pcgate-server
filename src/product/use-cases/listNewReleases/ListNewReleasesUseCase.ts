import { AppError } from '../../../AppError';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { Product } from '../../model';
import { ProductRepo } from '../../ProductRepo';
import { convertPrice } from '../../services';
import { ListNewReleasesRequestDto } from './ListNewReleasesRequestDto';

type Response = Either<AppError.UnexpectedError, Result<Product[]>>;

export class ListNewReleasesUseCase implements UseCase<ListNewReleasesRequestDto, Response> {
  constructor(private productRepo: ProductRepo) {}

  execute = async (request: ListNewReleasesRequestDto): Promise<Response> => {
    try {
      const { currency } = request;
      const products = await this.productRepo.listNewReleases();
      const productsWithCurrency = await convertPrice(products, currency);

      return right(Result.ok<Product[]>(productsWithCurrency));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
