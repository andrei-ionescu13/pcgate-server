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
  ) { }

  execute = async (request: SearchProductsRequestDto): Promise<Response> => {
    try {
      const { currency, ...query } = request;
      query.limit ||= LIMIT;
      query.limit = query.limit > LIMIT ? LIMIT : query.limit;

      const promiseResult = await Promise.all([
        this.productRepo.searchProducts(query),
        this.developerRepo.listDevelopers(),
        this.featureRepo.listFeatures(),
        this.genreRepo.listGenres(),
        this.operatingSystemRepo.listOperatingSystems(),
        this.platformRepo.listPlatforms(),
        this.publisherRepo.listPublishers(),
      ]);

      const filters = {
        developers: promiseResult[1],
        features: promiseResult[2],
        genres: promiseResult[3],
        operatingSystems: promiseResult[4],
        platforms: promiseResult[5],
        publishers: promiseResult[6],
      };

      const productsWithCurrency = await convertPrice(promiseResult[0].products, currency)

      return right(
        Result.ok<any>({
          products: productsWithCurrency,
          productCount: promiseResult[0].count,
          filters,
        }),
      );
    } catch (error) {
      return left(new AppError.UnexpectedError(error));
    }
  };
}
