import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { ProductDto } from '../../productMapper';
import { ProductQueriesRepoI } from '../../repo/queries';
import { ListNewReleasesRequestDto } from './listNewReleasesRequestDto';
import { ProductPricesConverter } from '../../../../productPricesConverter';
import { DiscountCommandsRepoI } from '../../../discount/repo/commands';
import { ExchangeRatesQueriesRepoI } from '../../../exchangeRates/repo/queries';
import { ProductCommandsRepoI } from '../../repo/commands';
import { ProductDisplayPriceCalculator } from '../../../../productDiscountApplier';

type Response = Result<ProductDto[], UseCaseErrors.UnexpectedError>;

export class ListNewReleasesUseCase implements UseCase<ListNewReleasesRequestDto, Response> {
  constructor(
    private productQueriesRepo: ProductQueriesRepoI,
    private discountCommandsRepo: DiscountCommandsRepoI,
    private exchangeRatesQueriesRepo: ExchangeRatesQueriesRepoI,
  ) {}

  execute = async (request: ListNewReleasesRequestDto): Promise<Response> => {
    try {
      const { currency } = request;
      const exchangeRate = await this.exchangeRatesQueriesRepo.getExchangeRate(currency);
      if (!exchangeRate) {
        return Result.fail(new UseCaseErrors.NotFound('Exchange rate not found'));
      }

      let products = await this.productQueriesRepo.listNewReleases();
      const productIds = products.map((product) => product._id);

      const discounts = await this.discountCommandsRepo.getMultipleActiveDiscountsByProducts(
        productIds,
      );
      products = ProductDisplayPriceCalculator.applyMultiple(products, discounts);
      products = ProductPricesConverter.convertList(products, exchangeRate.value);
      return Result.ok(products);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
