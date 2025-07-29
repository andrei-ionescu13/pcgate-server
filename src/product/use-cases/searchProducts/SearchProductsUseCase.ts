import { AppError } from '../../../AppError';
import { Either, left, Result, right } from '../../../Result';
import { DeveloperRepo } from '../../../developer/developerRepo';
import { FeatureRepo } from '../../../feature/featureRepo';
import { GenreRepo } from '../../../genre/GenreRepo';
import { OperatingSystemRepo } from '../../../operating-system/operatingSystemRepo';
import { PlatformRepo } from '../../../platform/PlatformRepo';
import { PublisherRepo } from '../../../publisher/PublisherRepo';
import { UseCase } from '../../../use-case';
import { ProductRepo } from '../../ProductRepo';
import { convertPrice } from '../../services';
import { SearchProductsRequestDto } from './SearchProductsRequestDto';

const LIMIT = 36;

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class SearchProductsUseCase implements UseCase<SearchProductsRequestDto, Response> {
  constructor(
    private productRepo: ProductRepo,
    private developerRepo: DeveloperRepo,
    private featureRepo: FeatureRepo,
    private genreRepo: GenreRepo,
    private operatingSystemRepo: OperatingSystemRepo,
    private platformRepo: PlatformRepo,
    private publisherRepo: PublisherRepo,
  ) {}

  execute = async (request: SearchProductsRequestDto): Promise<Response> => {
    try {
      const { currency, ...query } = request;
      query.limit ||= LIMIT;
      query.limit = query.limit > LIMIT ? LIMIT : query.limit;

      const result = await this.productRepo.searchProducts(query);

      const productsWithCurrency = await convertPrice(result.products, currency);

      return right(
        Result.ok<any>({
          ...result,
          products: productsWithCurrency,
        }),
      );
    } catch (error) {
      return left(new AppError.UnexpectedError(error));
    }
  };
}
