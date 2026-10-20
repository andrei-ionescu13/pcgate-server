import { UseCase } from '../../../../use-case';
import { SearchProductsRequestDto } from './SearchProductsRequestDto';
import { ProductQueriesRepoI } from '../../repo/queries';
import { ProductDto } from '../../productMapper';
import { Result } from '../../../../result';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { ExchangeRatesQueriesRepoI } from '../../../exchangeRates/repo/queries';
import { ProductPricesConverter } from '../../../../productPricesConverter';
import { ProductCommandsRepoI } from '../../repo/commands';
import { DiscountCommandsRepoI } from '../../../discount/repo/commands';

interface SearchProductsFilter {
  name: string;
  slug: string;
  count: number;
}

const LIMIT = 36;

type Response = Result<
  {
    products: ProductDto[];
    count: number;
    filters: {
      features: SearchProductsFilter;
      genres: SearchProductsFilter;
      operatingSystems: SearchProductsFilter;
      platforms: SearchProductsFilter;
      publishers: SearchProductsFilter;
      developers: SearchProductsFilter;
    };
  },
  UseCaseErrors.UnexpectedError
>;

export class SearchProductsUseCase implements UseCase<SearchProductsRequestDto, Response> {
  constructor(
    private productCommandsRepo: ProductCommandsRepoI,
    private discountCommandsRepo: DiscountCommandsRepoI,
    private exchangeRatesQueriesRepo: ExchangeRatesQueriesRepoI,
  ) {}

  execute = async (request: SearchProductsRequestDto): Promise<Response> => {
    try {
      const { currency, ...query } = request;
      query.limit ||= LIMIT;
      query.limit = query.limit > LIMIT ? LIMIT : query.limit;

      const exchangeRate = await this.exchangeRatesQueriesRepo.getExchangeRate(currency);
      if (!exchangeRate) {
        return Result.fail(new UseCaseErrors.NotFound('Exchange rate not found'));
      }

      const result = await this.productCommandsRepo.searchProducts(query);
      const productIds = result.products.map((product) => product._id);
      const discounts = await this.discountCommandsRepo.getMultipleActiveDiscountsByProducts(
        productIds,
      );

      result.products.forEach((product) => {
        const discount = discounts.find((discount) => product.discount === discount._id);
        product.applyDiscount(discount);
      });

      return Result.ok({
        ...result,
        products: ProductPricesConverter.convertList(result.products, exchangeRate.value),
      });
    } catch (error) {
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
