import { UseCaseErrors } from '../../../../useCaseErrors';
import { ExchangeRatesQueriesRepoI } from '../../../exchangeRates/repo/queries';
import { Product } from '../../../product/model';
import { ProductDto } from '../../../product/productMapper';
import { Result } from '../../../../result';
import { ProductServiceI } from '../../../../services/productService';
import { UseCase } from '../../../../use-case';
import { DealQueriesRepoI } from '../../repo/queries';
import { ListDealProductsBySlugRequestDto } from './ListCollectionProductsBySlugRequestDto';

const LIMIT = 12;

type Response = Result<
  {
    products: ProductDto[];
    hasNext: boolean;
  },
  UseCaseErrors.UnexpectedError
>;

export class ListDealProductsBySlugUseCase
  implements UseCase<ListDealProductsBySlugRequestDto, Response>
{
  constructor(
    private dealQueriesRepo: DealQueriesRepoI,
    private exchangeRatesQueriesRepo: ExchangeRatesQueriesRepoI,
    private ProductService: ProductServiceI,
  ) {}

  execute = async (request: ListDealProductsBySlugRequestDto): Promise<Response> => {
    try {
      const { slug, page, currency = 'USD' } = request;

      const result = await this.dealQueriesRepo.listDealProductsBySlug({
        slug,
        page,
        limit: LIMIT,
      });

      const exchangeRates = await this.exchangeRatesQueriesRepo.listAll();
      result.products = this.ProductService.convertPrice(exchangeRates, result.products, currency);

      return Result.ok(result);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
