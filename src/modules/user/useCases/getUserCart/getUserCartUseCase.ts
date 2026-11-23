import { UseCaseErrors } from '../../../../useCaseErrors';
import { CouponCommandsRepoI } from '../../../coupon/repo/commands';
import { ExchangeRatesQueriesRepoI } from '../../../exchangeRates/repo/queries';
import { ProductCommandsRepoI } from '../../../product/repo/commands';
import { Result } from '../../../../result';
import { UseCase } from '../../../../useCase';
import { CartDto, CartMapper } from '../../cartMappper';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { ProductQueriesRepoI } from '../../../product/repo/queries';
import { KeyQueriesRepoI } from '../../../key/repo/queries';
import { UserQueriesRepoI } from '../../repo/user/queries';
import { CouponQueriesRepoI } from '../../../coupon/repo/queries';
import { GetUserCartRequestDto } from './getUserCartController';
import { DiscountCommandsRepoI } from '../../../discount/repo/commands';

type Response = Result<CartDto, UseCaseErrors.UnexpectedError>;

//Todo find a better solution
export class GetUserCartUseCase implements UseCase<GetUserCartRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private productCommandsRepo: ProductCommandsRepoI,
    private productQueriesRepo: ProductQueriesRepoI,
    private keyQueriesRepo: KeyQueriesRepoI,
    private couponCommandsRepo: CouponCommandsRepoI,
    private couponQueriesRepo: CouponQueriesRepoI,
    private exchangeRatesRepo: ExchangeRatesQueriesRepoI,
    private discountCommandsRepo: DiscountCommandsRepoI,
  ) {}

  execute = async (request: GetUserCartRequestDto): Promise<Response> => {
    const { userId, currency } = request;
    let couponDto = null;

    try {
      const user = await this.userCommandsRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const cart = user.cart;
      const products = await this.productCommandsRepo.listProductsByIds(
        cart.items.map((item) => item.product),
      );
      const productIds = products.map((product) => product._id);
      const discounts = await this.discountCommandsRepo.getMultipleActiveDiscountsByProducts(
        productIds,
      );

      products.forEach((product) => {
        const discount = discounts.find((discount) => discount._id === product.discount);
        if (discount) {
          product.applyDiscount(discount);
        }
      });

      for (const product of products) {
        const keysCount = await this.keyQueriesRepo.getAvailableKeyCountByProduct(product._id);
        product.availableKeysCount = keysCount;
      }
      cart.syncProducts(products);

      if (cart.coupon) {
        const coupon = await this.couponCommandsRepo.getCoupon(cart.coupon);
        const result = cart.applyCoupon(coupon, user);
        if (result.error) {
          // return Result.fail(new UseCaseErrors.DomainValidation(result.error.message));
        }
      }

      if (cart.hasPriceChanged || cart.hasQuantityChanged) {
        await this.userCommandsRepo.save(user);
      }

      if (currency) {
        const exchangeRate = await this.exchangeRatesRepo.getExchangeRate(currency);
        cart.convertPrices(exchangeRate.value);
      }

      const productDtos = await this.productQueriesRepo.listProductsByIds(
        cart.items.map((item) => item.product),
      );

      if (cart.coupon) {
        couponDto = await this.couponQueriesRepo.getCoupon(cart.coupon);
      }
      return Result.ok({
        ...CartMapper.domainToDto(cart, productDtos),
        coupon: couponDto,
      });
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
