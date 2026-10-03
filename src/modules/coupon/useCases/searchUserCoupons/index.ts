import { Mongo } from '../../../../mongo';
import { UserQueriesRepo } from '../../../../user/repo/user/queries';
import { CouponQueriesRepo } from '../../repo/queries';
import { SearchUsercouponsController } from './searchUserCouponsController';
import { SearchUsercouponsUseCase } from './searchUserCouponsUseCase';

const userQueriesRepo = new UserQueriesRepo(Mongo.getCollection('users'));
const couponQueriesRepo = new CouponQueriesRepo(Mongo.getCollection('coupons'));
const searchUsercouponsUseCase = new SearchUsercouponsUseCase(userQueriesRepo, couponQueriesRepo);
export const searchUsercouponsController = new SearchUsercouponsController(
  searchUsercouponsUseCase,
);
