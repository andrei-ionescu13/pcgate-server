import { UseCaseErrors } from '../../../../useCaseErrors';
import { DiscountCommandsRepoI } from '../../../discount/repo/commands';
import { ExchangeRatesQueriesRepoI } from '../../../exchangeRates/repo/queries';
import { CartLineItem } from '../../domain/cartLineItem';
import { Price } from '../../../orders/domain/price';
import { Quantity } from '../../../orders/domain/quantity';
import { ProductCommandsRepoI } from '../../../product/repo/commands';
import { Result } from '../../../../result';
import { UseCase } from '../../../../useCase';
import { UseCaseError } from '../../../../useCaseError';
import { CartDto, CartMapper } from '../../cartMappper';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { KeyQueriesRepoI } from '../../../key/repo/queries';
import { ProductQueriesRepoI } from '../../../product/repo/queries';
import { AddProductToCartRequestDto } from './addProductToCartController';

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
    private productQueriesRepo: ProductQueriesRepoI,
    private discountCommandsRepo: DiscountCommandsRepoI,
    private keyQueriesRepo: KeyQueriesRepoI,
    private exchangeRatesQueriesRepo: ExchangeRatesQueriesRepoI,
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
      if (discount) {
        product.applyDiscount(discount);
      }

      const keysCount = await this.keyQueriesRepo.getAvailableKeyCountByProduct(product._id);

      if (keysCount === 0) {
        return Result.fail(new AddProductToCartErrors.ProductNotAvailableError());
      }

      let cart = user.cart;
      let item = cart.getItemByProduct(productId);

      if (item) {
        const quantity = new Quantity({ value: item.quantity.value + 1 });
        const updateResult = item.updateQuantity(quantity, keysCount);

        if (updateResult.isErr()) {
          return Result.fail(new UseCaseErrors.DomainValidation(updateResult.error.message));
        }
      } else {
        const quantityOrError = Quantity.create();
        //TODO maybe remove original prices
        const originalPriceOrError = Price.create(
          product.originalPrice?.value || product.price.value,
        );
        const originalLinePriceOrError = Price.create(
          product.originalPrice?.value || product.price.value,
        );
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

        const itemOrError = CartLineItem.create({
          discount: discount?._id || null,
          linePrice: finalLinePrice,
          price: finalPrice,
          originalLinePrice,
          originalPrice,
          product: productId,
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

      this.userCommandsRepo.save(user);
      if (currency) {
        const exchangeRate = await this.exchangeRatesQueriesRepo.getExchangeRate(currency);
        if (!exchangeRate) {
          return Result.fail(new UseCaseErrors.NotFound('Exchange rate not found'));
        }

        cart.convertPrices(exchangeRate.value);
      }

      const productDtos = await this.productQueriesRepo.listProductsByIds(
        cart.items.map((item) => item.product),
      );

      return Result.ok(CartMapper.domainToDto(cart, productDtos));
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
