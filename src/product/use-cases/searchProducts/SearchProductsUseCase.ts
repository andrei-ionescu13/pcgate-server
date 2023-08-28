import { AppError } from '../../../AppError';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { ProductRepo } from '../../ProductRepo';
import { SearchProductsRequestDto } from './SearchProductsRequestDto';

const LIMIT = 36;

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class SearchProductsUseCase implements UseCase<SearchProductsRequestDto, Response> {
  constructor(private productRepo: ProductRepo) {}

  execute = async (request: SearchProductsRequestDto): Promise<Response> => {
    try {
      const query = request;
      query.limit ||= LIMIT;
      query.limit = query.limit > LIMIT ? LIMIT : query.limit;

      const products = await this.productRepo.searchProducts(query);
      console.log(products);
      return right(Result.ok<any>(products));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
