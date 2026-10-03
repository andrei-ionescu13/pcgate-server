import { UseCaseErrors } from '../../../AppError';
import { CouponCommandsRepoI } from '../../../modules/coupon/repo/commands';
import { Result } from '../../../Result';
import { CartService } from '../../../services/cartService';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { UserRepo } from '../../UserRepo';
import { ApplycouponRequestDto } from './applyPromoCodeRequestDto';

const checkObjectIdIncludes = (arr, item) => {
  let included = false;

  for (let index = 0; index < arr.length; index++) {
    if (arr[index].equals(item)) {
      included = true;
      break;
    }
  }

  return included;
};

export namespace ApplyCouponErrors {
  export class CouponAlreadyApplied extends UseCaseError {
    constructor() {
      super('A coupon is already applied');
    }
  }

  export class CouponExpired extends UseCaseError {
    constructor() {
      super('Promo code expired');
    }
  }

  export class CouponAlreadyUsed extends UseCaseError {
    constructor() {
      super('Coupon already used');
    }
  }
}

type Response = Result<any, UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound>;

export class ApplycouponUseCase implements UseCase<ApplycouponRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private couponCommandsRepo: CouponCommandsRepoI,
    private cartService: CartService,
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

      if (cart.coupon) {
        return Result.fail(new ApplyCouponErrors.CouponAlreadyApplied());
      }

      if (coupon.isExpired) {
        return Result.fail(new ApplyCouponErrors.CouponExpired());
      }

      let isUsed = false;
      for (let index = 0; index < user.couponsUsed.length; index++) {
        if (user.couponsUsed[index] === coupon._id) {
          isUsed = true;
          break;
        }
      }

      if (isUsed) {
        return Result.fail(new ApplyCouponErrors.CouponAlreadyUsed());
      }

      let userHascoupon = false;
      if (coupon.userSelection.value === 'selected') {
        for (let index = 0; index < user.coupons.length; index++) {
          if (user.coupons[index] === coupon._id) {
            userHascoupon = true;
            break;
          }
        }
      }

      if (!userHascoupon) {
        return Result.fail(new UseCaseErrors.NotFound('Coupon not found'));
      }

      let productHascoupon = false;
      if (coupon.productSelection.value === 'selected') {
        for (let index = 0; index < cart.items.length; index++) {
          if (checkObjectIdIncludes(coupon.products, cart.items[index].productId)) {
            productHascoupon = true;
            break;
          }
        }
      }

      if (!userHascoupon) {
        return Result.fail(new UseCaseErrors.NotFound('Promo code not appliable'));
      }

      const addCouponResult = cart.addCoupon(coupon._id);
      if (addCouponResult.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(addCouponResult.error.message));
      }

      cart = await this.cartService.updateCartProducts(cart);
      cart = this.cartService.calculateCart(cart);
      await this.userCommandsRepo.save(user);

      return Result.ok(cart);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
