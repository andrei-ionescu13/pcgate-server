import { UseCaseErrors } from '../../../../useCaseErrors';
import { ExchangeRatesQueriesRepoI } from '../../../exchangeRates/repo/queries';
import { ProductDto } from '../../../product/productMapper';
import { Result } from '../../../../result';
import { ProductServiceI } from '../../../../services/productService';
import { UseCase } from '../../../../use-case';
import { DealQueriesRepoI } from '../../repo/queries';
import { ListDealProductsBySlugRequestDto } from './ListCollectionProductsBySlugRequestDto';
import { DiscountCommandsRepoI } from '../../../discount/repo/commands';
import { ProductDisplayPriceCalculator } from '../../../../productDiscountApplier';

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
    private discountCommandsRepo: DiscountCommandsRepoI,
    private exchangeRatesQueriesRepo: ExchangeRatesQueriesRepoI,
  ) {}

  execute = async (request: ListDealProductsBySlugRequestDto): Promise<Response> => {
    try {
      const { slug, page, currency = 'USD' } = request;

      const exchangeRate = await this.exchangeRatesQueriesRepo.getExchangeRate(currency);
      if (!exchangeRate) {
        return Result.fail(new UseCaseErrors.NotFound('Exchange rate not found'));
      }

      const result = await this.dealQueriesRepo.listDealProductsBySlug({
        slug,
        page,
        limit: LIMIT,
      });

      let products = result.products;
      const productIds = products.map((product) => product._id);

      const discounts = await this.discountCommandsRepo.getMultipleActiveDiscountsByProducts(
        productIds,
      );
      products = ProductDisplayPriceCalculator.applyMultiple(products, discounts);

      return Result.ok({ ...result, products });
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
