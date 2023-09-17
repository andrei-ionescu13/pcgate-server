import { AppError } from '../../../AppError';
import { NotFoundError, ForbiddenError } from '../../../errors';
import { ExchangeRatesRepoI } from '../../../exchange_rates/ExchangeRatesRepo';
import { ProductRepo } from '../../../product/ProductRepo';
import { Either, Result, left, right } from '../../../Result';
import { CartService } from '../../../services/cartService';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { UserRepo } from '../../UserRepo';
import { AddProductToCartRequestDto } from './AddProductToCartRequestDto';

export namespace AddProductToCartErrors {
  export class ProductNotAvailableError extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'Products not available' } as UseCaseError);
    }
  }
}

type Response = Either<AppError.UnexpectedError | AppError.NotFound, Result<any>>;

export class AddProductToCartUseCase implements UseCase<AddProductToCartRequestDto, Response> {
  constructor(
    private userRepo: UserRepo,
    private productRepo: ProductRepo,
    private exchangeRatesRepo: ExchangeRatesRepoI,
    private cartService: CartService,
  ) {}

  execute = async (request: AddProductToCartRequestDto): Promise<Response> => {
    const { userId, productId, currency } = request;

    try {
      const user = await this.userRepo.getUser(userId);
      const userFound = !!user;

      if (!userFound) {
        return left(new AppError.NotFound('User not found'));
      }

      const product = await this.productRepo.getProduct(productId);

      const productFound = !!product;

      if (!productFound) {
        return left(new AppError.NotFound('Product not found'));
      }

      let cart = user.cart;
      let itemInCart = cart.items.find(
        (item) => item.productId.toString() === product._id.toString() && !item.promoCodeIsApplied,
      );

      if (itemInCart) {
        itemInCart = {
          ...itemInCart,
          product,
          quantity: itemInCart.quantity + 1,
        };
        Object.assign(
          cart.items.find((item) => item._id.toString() === itemInCart._id.toString()),
          itemInCart,
        );
      } else {
        cart.items.push({
          product,
          productId: product._id,
          quantity: 1,
        });
      }

      cart = this.cartService.calculateCart(cart);

      const calculateQuantity = (array, item) =>
        array.reduce((acc, _item) => {
          if (_item.productId.equals(item.productId)) {
            return acc + item.quantity;
          }
          return acc;
        }, 0);

      let hasQuantityError = false;

      for (const item of cart.items) {
        if (calculateQuantity(cart.items, item) > product.keys.length) {
          hasQuantityError = true;
          break;
        }
      }

      if (hasQuantityError) {
        return left(new AddProductToCartErrors.ProductNotAvailableError());
      }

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
