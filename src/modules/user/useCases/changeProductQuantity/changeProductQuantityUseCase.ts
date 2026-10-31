import { UseCaseErrors } from '../../../../useCaseErrors';
import { ExchangeRatesQueriesRepoI } from '../../../exchangeRates/repo/queries';
import { Quantity } from '../../../orders/domain/quantity';
import { ProductCommandsRepoI } from '../../../product/repo/commands';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UseCaseError } from '../../../../useCaseError';
import { CartDto, CartMapper } from '../../cartMappper';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { ChangeProductQuantityRequestDto } from './changeProductQuantityRequestDto';
import { KeyQueriesRepoI } from '../../../key/repo/queries';
import { ProductQueriesRepoI } from '../../../product/repo/queries';

export namespace ChangeProductQuantityErrors {
  export class QuantityNotAllowedError extends UseCaseError {
    constructor() {
      super('Quantity not allowed');
    }
  }

  export class ProductNotInCartError extends UseCaseError {
    constructor() {
      super('Product not in cart');
    }
  }

  export class ProductHascouponAppliedError extends UseCaseError {
    constructor() {
      super('Product has coupon applied');
    }
  }
}

type Response = Result<
  CartDto,
  | UseCaseErrors.UnexpectedError
  | UseCaseErrors.NotFound
  | ChangeProductQuantityErrors.ProductHascouponAppliedError
  | ChangeProductQuantityErrors.ProductNotInCartError
  | ChangeProductQuantityErrors.QuantityNotAllowedError
>;

export class ChangeProductQuantityUseCase
  implements UseCase<ChangeProductQuantityRequestDto, Response>
{
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private productCommandsRepo: ProductCommandsRepoI,
    private productQueriesRepo: ProductQueriesRepoI,
    private keyQueriesRepo: KeyQueriesRepoI,
    private exchangeRatesQueriesRepo: ExchangeRatesQueriesRepoI,
  ) {}

  execute = async (request: ChangeProductQuantityRequestDto): Promise<Response> => {
    const { userId, currency, productId } = request;

    try {
      const user = await this.userCommandsRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const quantityOrError = Quantity.create(request.quantity);
      if (quantityOrError.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(quantityOrError.error.message));
      }

      const quantity = quantityOrError.value;
      const product = await this.productCommandsRepo.getProduct(productId);
      if (!product) {
        return Result.fail(new UseCaseErrors.NotFound('Product not found'));
      }

      let cart = user.cart;
      const item = cart.items.find((item) => item.product === product._id);

      if (!item) {
        return Result.fail(new ChangeProductQuantityErrors.ProductNotInCartError());
      }

      const keyCount = await this.keyQueriesRepo.getAvailableKeyCountByProduct(product._id);
      const updateResult = item.updateQuantity(quantity, keyCount);
      if (updateResult.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(updateResult.error.message));
      }

      cart.calculateCart();
      await this.userCommandsRepo.save(user);

      if (currency) {
        await this.userCommandsRepo.save(user);
        const exchangeRate = await this.exchangeRatesQueriesRepo.getExchangeRate(currency);
        cart.convertPrices(exchangeRate.value);
      }
      const productDtos = await this.productQueriesRepo.listProductsByIds(
        cart.items.map((item) => item.product),
      );

      return Result.ok(CartMapper.domainToDto(cart, productDtos));
    } catch (error) {
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
