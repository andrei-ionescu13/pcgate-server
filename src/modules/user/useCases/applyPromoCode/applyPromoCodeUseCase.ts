import { UseCaseErrors } from '../../../../useCaseErrors';
import { CouponCommandsRepoI } from '../../../coupon/repo/commands';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UseCaseError } from '../../../../useCaseError';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { ApplycouponRequestDto } from './applyPromoCodeRequestDto';
import { CartMapper } from '../../cartMappper';
import { ProductQueriesRepoI } from '../../../product/repo/queries';
import { CouponQueriesRepoI } from '../../../coupon/repo/queries';

type Response = Result<any, UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound>;

export class ApplycouponUseCase implements UseCase<ApplycouponRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private couponCommandsRepo: CouponCommandsRepoI,
    private couponQueriesRepo: CouponQueriesRepoI,
    private productQueriesRepo: ProductQueriesRepoI,
  ) {}

  execute = async (request: ApplycouponRequestDto): Promise<Response> => {
    const { userId, code } = request;
    let couponDto = null;

    try {
      const user = await this.userCommandsRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      let cart = user.cart;

      const coupon = await this.couponCommandsRepo.getCouponByCode(code);
      if (!coupon) {
        return Result.fail(new UseCaseErrors.NotFound('coupon not found'));
      }

      const applyCouponResult = cart.applyCoupon(coupon, user);
      if (applyCouponResult.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(applyCouponResult.error.message));
      }

      await this.userCommandsRepo.save(user);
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
