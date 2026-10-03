import { UseCase } from '../../../../use-case';
import { convertPrice } from '../../services';
import { SearchProductsRequestDto } from './SearchProductsRequestDto';
import { ProductQueriesRepoI } from '../../repo/queries';
import { ProductDto } from '../../productMapper';
import { Result } from '../../../../Result';
import { UseCaseErrors } from '../../../../AppError';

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
  constructor(private productQueriesRepo: ProductQueriesRepoI) {}

  execute = async (request: SearchProductsRequestDto): Promise<Response> => {
    try {
      const { currency, ...query } = request;
      query.limit ||= LIMIT;
      query.limit = query.limit > LIMIT ? LIMIT : query.limit;

      const result = await this.productQueriesRepo.searchProducts(query);
      const productsWithCurrency = await convertPrice(result.products, currency);

      return Result.ok({
        ...result,
        products: productsWithCurrency,
      });
    } catch (error) {
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
