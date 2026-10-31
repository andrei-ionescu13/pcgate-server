import { UseCaseErrors } from '../../../../useCaseErrors';
import { CouponCommandsRepoI } from '../../../coupon/repo/commands';
import { ExchangeRatesQueriesRepoI } from '../../../exchangeRates/repo/queries';
import { ProductCommandsRepoI } from '../../../product/repo/commands';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { CartDto, CartMapper } from '../../cartMappper';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { GetUserCartRequestDto } from './getUserCartRequestDto';
import { ProductQueriesRepoI } from '../../../product/repo/queries';
import { KeyQueriesRepoI } from '../../../key/repo/queries';

type Response = Result<CartDto, UseCaseErrors.UnexpectedError>;

export class GetUserCartUseCase implements UseCase<GetUserCartRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private productCommandsRepo: ProductCommandsRepoI,
    private productQueriesRepo: ProductQueriesRepoI,
    private keyQueriesRepoI: KeyQueriesRepoI,
    private couponCommandsRepo: CouponCommandsRepoI,
    private exchangeRatesRepo: ExchangeRatesQueriesRepoI,
  ) {}

  execute = async (request: GetUserCartRequestDto): Promise<Response> => {
    const { userId, currency } = request;

    try {
      const user = await this.userCommandsRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const cart = user.cart;
      const products = await this.productCommandsRepo.listProductsByIds(
        cart.items.map((item) => item.product),
      );

      for (const product of products) {
        const keysCount = await this.keyQueriesRepoI.getAvailableKeyCountByProduct(product._id);
        product.availableKeysCount = keysCount;
      }

      cart.syncProducts(products);

      if (cart.coupon) {
        const coupon = await this.couponCommandsRepo.getCoupon(cart.coupon);
        const result = cart.applyCoupon(coupon, user);
        if (result.error) {
          return Result.fail(new UseCaseErrors.DomainValidation(result.error.message));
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

      return Result.ok(CartMapper.domainToDto(cart, productDtos));
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
