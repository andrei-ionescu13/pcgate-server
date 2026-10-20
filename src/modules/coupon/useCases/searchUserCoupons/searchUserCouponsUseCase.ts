import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UserQueriesRepoI } from '../../../user/repo/user/queries';
import { CouponDto } from '../../couponMapper';
import { CouponQueriesRepoI } from '../../repo/queries';
import { SearchUsercouponsRequestDto } from './searchUserCouponsRequestDto';

const LIMIT = 12;

type Response = Result<{ coupons: CouponDto[]; count: number }, UseCaseErrors.UnexpectedError>;

export class SearchUsercouponsUseCase implements UseCase<SearchUsercouponsRequestDto, Response> {
  constructor(
    private userQueriesRepo: UserQueriesRepoI,
    private couponQueriesRepo: CouponQueriesRepoI,
  ) {}

  execute = async (request: SearchUsercouponsRequestDto): Promise<Response> => {
    const { userId, ...query } = request;
    query.limit &&= LIMIT;

    try {
      const user = await this.userQueriesRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const result = await this.couponQueriesRepo.searchUserCoupons(userId, query);
      return Result.ok(result);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
