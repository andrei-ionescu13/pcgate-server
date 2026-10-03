import { UseCaseErrors } from '../../../AppError';
import { ForbiddenError } from '../../../errors';
import { ExchangeRatesQueriesRepoI } from '../../../modules/exchangeRates/repo/queries';
import { ProductRepo } from '../../../modules/product/ProductRepo';
import { ProductCommandsRepoI } from '../../../modules/product/repo/commands';
import { Result } from '../../../Result';
import { CartService } from '../../../services/cartService';
import { ProductService } from '../../../services/productService';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { UserRepo } from '../../UserRepo';
import { ChangeProductQuantityRequestDto } from './changeProductQuantityRequestDto';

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
  any,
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
    private exchangeRatesQueriesRepo: ExchangeRatesQueriesRepoI,
    private cartService: CartService,
  ) {}

  execute = async (request: ChangeProductQuantityRequestDto): Promise<Response> => {
    const { userId, currency, productId, quantity } = request;

    try {
      const user = await this.userCommandsRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      if (quantity <= 0) {
        return Result.fail(new ChangeProductQuantityErrors.QuantityNotAllowedError());
      }

      const product = await this.productCommandsRepo.getProduct(productId);
      if (!product) {
        return Result.fail(new UseCaseErrors.NotFound('Product not found'));
      }

      let cart = user.cart;

      let itemInCart = cart.items.find((item) => item.productId === product._id);

      if (!itemInCart) {
        return Result.fail(new ChangeProductQuantityErrors.ProductNotInCartError());
      }

      if (itemInCart.couponApplied) {
        return Result.fail(new ChangeProductQuantityErrors.ProductHascouponAppliedError());
      }

      if (quantity > product.keys.length) {
        return Result.fail(new ChangeProductQuantityErrors.QuantityNotAllowedError());
      }

      itemInCart.updateQuantity(quantity);

      Object.assign(
        cart.items.find((item) => item._id.toString() === itemInCart._id.toString()),
        itemInCart,
      );

      cart = await this.cartService.updateCartProducts(cart);
      cart = this.cartService.calculateCart(cart);

      await this.userCommandsRepo.save(user);
      const exchangeRates = await this.exchangeRatesQueriesRepo.listAll();

      cart = await this.cartService.convertCartPrices(cart, exchangeRates, currency);

      return Result.ok(cart);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
