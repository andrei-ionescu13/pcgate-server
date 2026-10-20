import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { DiscountCommandsRepoI } from '../../../discount/repo/commands';
import { ExchangeRatesQueriesRepoI } from '../../../exchangeRates/repo/queries';
import { ProductDto, ProductMapper } from '../../productMapper';
import { ProductCommandsRepoI } from '../../repo/commands';
import { ProductQueriesRepoI } from '../../repo/queries';
import { GetProductBySlugRequestDto } from './getProductBySlugRequestDto';
import { ProductPricesConverter } from '../../../../productPricesConverter';

type Response = Result<ProductDto | null, UseCaseErrors.NotFound | UseCaseErrors.UnexpectedError>;

export class GetProductBySlugUseCase implements UseCase<GetProductBySlugRequestDto, Response> {
  constructor(
    private productCommandsRepo: ProductCommandsRepoI,
    private discountCommandsRepo: DiscountCommandsRepoI,
    private exchangeRatesQueriesRepo: ExchangeRatesQueriesRepoI,
  ) {}

  execute = async (request: GetProductBySlugRequestDto): Promise<Response> => {
    const { slug, currency } = request;

    try {
      const product = await this.productCommandsRepo.getProductBySlug(slug);
      if (!product) {
        return Result.fail(new UseCaseErrors.NotFound('Product not found'));
      }

      const discount = await this.discountCommandsRepo.getActiveDiscountByProduct(product._id);
      if (discount) {
        const result = product.applyDiscount(discount);
        if (result.isErr()) {
          return Result.fail(new UseCaseErrors.DomainValidation(result.error.message));
        }
      }

      const exchangeRate = await this.exchangeRatesQueriesRepo.getExchangeRate(currency);
      if (!exchangeRate) {
        return Result.fail(new UseCaseErrors.NotFound('Exchange rate not found'));
      }

      return Result.ok(ProductPricesConverter.convert(product, exchangeRate.value));
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
