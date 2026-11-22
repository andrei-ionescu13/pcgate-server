import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../useCase';
import { DiscountCommandsRepoI } from '../../../discount/repo/commands';
import { ExchangeRatesQueriesRepoI } from '../../../exchangeRates/repo/queries';
import { ProductDto, ProductMapper } from '../../productMapper';
import { ProductCommandsRepoI } from '../../repo/commands';
import { ProductQueriesRepoI } from '../../repo/queries';
import { ProductPricesConverter } from '../../../../productPricesConverter';
import { ProductDisplayPriceCalculator } from '../../../../productDiscountApplier';
import { GetProductBySlugRequestDto } from './getProductBySlugController';

type Response = Result<ProductDto | null, UseCaseErrors.NotFound | UseCaseErrors.UnexpectedError>;

export class GetProductBySlugUseCase implements UseCase<GetProductBySlugRequestDto, Response> {
  constructor(
    private productQueriesRepo: ProductQueriesRepoI,
    private discountCommandsRepo: DiscountCommandsRepoI,
    private exchangeRatesQueriesRepo: ExchangeRatesQueriesRepoI,
  ) {}

  execute = async (request: GetProductBySlugRequestDto): Promise<Response> => {
    const { slug, currency } = request;

    try {
      let product = await this.productQueriesRepo.getProductBySlug(slug);
      if (!product) {
        return Result.fail(new UseCaseErrors.NotFound('Product not found'));
      }

      const discount = await this.discountCommandsRepo.getActiveDiscountByProduct(product._id);
      console.log(discount);
      if (discount) {
        product = ProductDisplayPriceCalculator.apply(product, discount);
      }

      const exchangeRate = await this.exchangeRatesQueriesRepo.getExchangeRate(currency);
      if (!exchangeRate) {
        return Result.fail(new UseCaseErrors.NotFound('Exchange rate not found'));
      }

      return Result.ok(ProductPricesConverter.convert(product, exchangeRate.value));
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
