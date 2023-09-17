import { AppError } from '../../../AppError';
import { ForbiddenError } from '../../../errors';
import { ExchangeRatesRepo } from '../../../exchange_rates/ExchangeRatesRepo';
import { ProductRepo } from '../../../product/ProductRepo';
import { Either, Result, left, right } from '../../../Result';
import { CartService } from '../../../services/cartService';
import { ProductService } from '../../../services/productService';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { UserRepo } from '../../UserRepo';
import { ChangeProductQuantityRequestDto } from './ChangeProductQuantityRequestDto';

export namespace ChangeProductQuantityErrors {
  export class QuantityNotAllowedError extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'Quantity not allowed' } as UseCaseError);
    }
  }

  export class ProductNotInCartError extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'Product not in cart' } as UseCaseError);
    }
  }

  export class ProductHasPromocodeAppliedError extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'Product has promocode applied' } as UseCaseError);
    }
  }
}

type Response = Either<
  | AppError.UnexpectedError
  | AppError.NotFound
  | ChangeProductQuantityErrors.ProductHasPromocodeAppliedError
  | ChangeProductQuantityErrors.ProductNotInCartError
  | ChangeProductQuantityErrors.QuantityNotAllowedError,
  Result<any>
>;

export class ChangeProductQuantityUseCase
  implements UseCase<ChangeProductQuantityRequestDto, Response>
{
  constructor(
    private userRepo: UserRepo,
    private productRepo: ProductRepo,
    private exchangeRatesRepo: ExchangeRatesRepo,
    private cartService: CartService,
  ) {}

  execute = async (request: ChangeProductQuantityRequestDto): Promise<Response> => {
    const { userId, currency, productId, quantity } = request;

    try {
      const user = await this.userRepo.getUser(userId);
      const userFound = !!user;

      if (!userFound) {
        return left(new AppError.NotFound('User not found'));
      }

      if (quantity <= 0) {
        return left(new ChangeProductQuantityErrors.QuantityNotAllowedError());
      }

      const product = await this.productRepo.getProduct(productId);
      const productFound = !!product;

      if (!productFound) {
        return left(new AppError.NotFound('Product not found'));
      }

      let cart = user.cart;

      let itemInCart = cart.items.find((item) => item.productId.equals(product._id));

      if (!itemInCart) {
        return left(new ChangeProductQuantityErrors.ProductNotInCartError());
      }

      if (itemInCart.promoCodeIsApplied) {
        return left(new ChangeProductQuantityErrors.ProductHasPromocodeAppliedError());
      }

      if (quantity > product.keys.length) {
        return left(new ChangeProductQuantityErrors.QuantityNotAllowedError());
      }

      itemInCart = {
        ...itemInCart,
        product,
        quantity,
      };

      Object.assign(
        cart.items.find((item) => item._id.toString() === itemInCart._id.toString()),
        itemInCart,
      );

      cart = await this.cartService.updateCartProducts(cart);
      cart = this.cartService.calculateCart(cart);

      await this.userRepo.updateUser(userId, { cart });
      const exchangeRates = await this.exchangeRatesRepo.listAll();

      cart = await this.cartService.convertCartPrices(cart, exchangeRates, currency);

      return right(Result.ok<any>(cart));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
