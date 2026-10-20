import { userDb } from '../..';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { CouponCommandsRepoI } from '../../../coupon/repo/commands';
import { ExchangeRatesQueriesRepoI } from '../../../exchangeRates/repo/queries';
import { ProductCommandsRepoI } from '../../../product/repo/commands';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { CartDto, CartMapper } from '../../cartMappper';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { UserRepo } from '../../UserRepo';
import { GetUserCartRequestDto } from './getUserCartRequestDto';

type Response = Result<CartDto, UseCaseErrors.UnexpectedError>;

export class GetUserCartUseCase implements UseCase<GetUserCartRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private productCommandsRepo: ProductCommandsRepoI,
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

      const exchangeRates = await this.exchangeRatesRepo.listAll();
      cart.convertPrices(exchangeRates, currency);
      return Result.ok(CartMapper.domainToDto(cart));
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
