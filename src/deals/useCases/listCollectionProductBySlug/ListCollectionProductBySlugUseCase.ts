import { AppError } from '../../../AppError';
import { ExchangeRatesRepoI } from '../../../exchange_rates/ExchangeRatesRepo';
import { Product } from '../../../product/model';
import { Either, Result, left, right } from '../../../Result';
import { ProductServiceI } from '../../../services/productService';
import { UseCase } from '../../../use-case';
import { DealRepoI } from '../../dealRepo';
import { ListDealProductBySlugRequestDto } from './ListCollectionProductBySlugRequestDto';

const LIMIT = 12;

type Response = Either<
  AppError.UnexpectedError,
  Result<{
    products: Product[];
    hasNext: boolean;
  }>
>;

export class ListDealProductBySlugUseCase
  implements UseCase<ListDealProductBySlugRequestDto, Response>
{
  constructor(
    private dealRepo: DealRepoI,
    private exchangeRatesRepo: ExchangeRatesRepoI,
    private ProductService: ProductServiceI,
  ) {}

  execute = async (request: ListDealProductBySlugRequestDto): Promise<Response> => {
    try {
      const { slug, page, currency = 'USD' } = request;

      const result = await this.dealRepo.listDealProductsBySlug({
        slug,
        page,
        limit: LIMIT,
      });

      const exchangeRates = await this.exchangeRatesRepo.listAll();
      result.products = this.ProductService.convertPrice(exchangeRates, result.products, currency);

      return right(
        Result.ok<{
          products: Product[];
          hasNext: boolean;
        }>(result),
      );
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
