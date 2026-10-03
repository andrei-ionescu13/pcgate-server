import { UseCaseErrors } from '../../../AppError';
import { DiscountCommandsRepoI } from '../../../modules/discount/repo/commands';
import { ExchangeRatesQueriesRepoI } from '../../../modules/exchangeRates/repo/queries';
import { LineItem } from '../../../modules/orders/domain/lineItem';
import { Price } from '../../../modules/orders/domain/price';
import { Quantity } from '../../../modules/orders/domain/quantity';
import { ProductRepo } from '../../../modules/product/ProductRepo';
import { ProductCommandsRepoI } from '../../../modules/product/repo/commands';
import { ProductQueriesRepoI } from '../../../modules/product/repo/queries';
import { Result } from '../../../Result';
import { CartService } from '../../../services/cartService';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { CartDto, CartMapper } from '../../cartMappper';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { UserRepo } from '../../UserRepo';
import { AddProductToCartRequestDto } from './addProductToCartRequestDto';

export namespace AddProductToCartErrors {
  export class ProductNotAvailableError extends UseCaseError {
    constructor() {
      super('Products not available');
    }
  }
}

type Response = Result<CartDto, UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound>;

export class AddProductToCartUseCase implements UseCase<AddProductToCartRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private productCommandsRepo: ProductCommandsRepoI,
    private discountCommandsRepo: DiscountCommandsRepoI,
    private exchangeRatesRepo: ExchangeRatesQueriesRepoI,
    private cartService: CartService,
  ) {}

  execute = async (request: AddProductToCartRequestDto): Promise<Response> => {
    const { userId, productId, currency } = request;

    try {
      const user = await this.userCommandsRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const product = await this.productCommandsRepo.getProduct(productId);
      if (!product) {
        return Result.fail(new UseCaseErrors.NotFound('Product not found'));
      }
      const discount = await this.discountCommandsRepo.getActiveDiscountByProduct(product._id);
      product.applyDiscount(discount);

      let cart = user.cart;
      let item = cart.getItemByProduct(productId);

      if (item) {
        const quantityOrError = Quantity.create(item.quantity.value + 1);
        if (quantityOrError.isErr()) {
          return Result.fail(new UseCaseErrors.DomainValidation(quantityOrError.error.message));
        }

        const quantity = quantityOrError.value;
        item.updateQuantity(quantity);
      } else {
        const quantityOrError = Quantity.create();
        const originalPriceOrError = Price.create(product.originalPrice.value);
        const originalLinePriceOrError = Price.create(product.originalPrice.value);
        const finalPriceOrError = Price.create(product.price.value);
        const finalLinePriceOrError = Price.create(product.price.value);
        const combinedResult = Result.combine([
          quantityOrError,
          originalPriceOrError,
          originalLinePriceOrError,
          finalPriceOrError,
          finalLinePriceOrError,
        ]);

        if (combinedResult.isErr()) {
          return Result.fail(new UseCaseErrors.DomainValidation(combinedResult.error.message));
        }

        const quantity = quantityOrError.value;
        const originalPrice = originalPriceOrError.value;
        const originalLinePrice = originalLinePriceOrError.value;
        const finalPrice = finalPriceOrError.value;
        const finalLinePrice = finalLinePriceOrError.value;

        const itemOrError = LineItem.create({
          discount,
          discountId: discount._id,
          finalLinePrice,
          finalPrice,
          originalLinePrice,
          originalPrice,
          product,
          productId,
          quantity,
        });

        if (itemOrError.isErr()) {
          return Result.fail(new UseCaseErrors.DomainValidation(itemOrError.error.message));
        }

        item = itemOrError.value;
        const addItemResult = cart.addItem(item);

        if (addItemResult.isErr()) {
          return Result.fail(new UseCaseErrors.DomainValidation(addItemResult.error.message));
        }
      }

      const hasQuantityError = item.quantity.value > product.keys.length;
      if (hasQuantityError) {
        return Result.fail(new AddProductToCartErrors.ProductNotAvailableError());
      }

      cart = this.cartService.calculateCart(cart);
      user.updateCart(cart);

      this.userCommandsRepo.save(user);
      const exchangeRates = await this.exchangeRatesRepo.listAll();
      cart = await this.cartService.convertCartPrices(cart, exchangeRates, currency);
      return Result.ok(CartMapper.domainToDto(cart));
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
