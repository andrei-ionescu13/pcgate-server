import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UserQueriesRepoI } from '../../../user/repo/user/queries';
import { CouponDto } from '../../couponMapper';
import { CouponQueriesRepoI } from '../../repo/queries';
import { SearchUsercouponsRequestDto } from './searchUserCouponsRequestDto';
import { UserDto } from '../../../user/userMapper';

const LIMIT = 12;

type Response = Result<{ coupons: CouponDto[]; count: number }, UseCaseErrors.UnexpectedError>;

export class SearchUsercouponsUseCase implements UseCase<SearchUsercouponsRequestDto, Response> {
  constructor(
    private userQueriesRepo: UserQueriesRepoI,
    private couponQueriesRepo: CouponQueriesRepoI,
  ) {}

  mapCoupons = (coupons: CouponDto[], user: UserDto) =>
    coupons.map((coupon) => {
      let status = 'active';
      if (user.couponsUsed.includes(coupon._id)) {
        status = 'used';
      }

      if (coupon.endDate && coupon.endDate < new Date()) {
        status = 'expired';
      }

      return { ...coupon, status };
    });

  execute = async (request: SearchUsercouponsRequestDto): Promise<Response> => {
    const { userId, ...query } = request;
    query.limit &&= LIMIT;

    try {
      const user = await this.userQueriesRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const result = await this.couponQueriesRepo.searchUserCoupons(userId, query);
      result.coupons = this.mapCoupons(result.coupons, user);
      return Result.ok(result);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
