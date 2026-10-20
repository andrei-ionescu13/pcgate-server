import { UseCaseErrors } from '../../../../useCaseErrors';
import { CouponCommandsRepoI } from '../../../coupon/repo/commands';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UseCaseError } from '../../../../useCaseError';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { UserRepo } from '../../UserRepo';
import { ApplycouponRequestDto } from './applyPromoCodeRequestDto';

type Response = Result<any, UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound>;

export class ApplycouponUseCase implements UseCase<ApplycouponRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private couponCommandsRepo: CouponCommandsRepoI,
  ) {}

  execute = async (request: ApplycouponRequestDto): Promise<Response> => {
    const { userId, code } = request;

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

      cart.calculateCart();
      await this.userCommandsRepo.save(user);

      return Result.ok(cart);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
