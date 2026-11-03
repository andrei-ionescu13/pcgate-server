import { UserCommandsRepo } from '../../repo/user/commands';
import { CouponCommandsRepo } from '../../../coupon/repo/commands';
import { Mongo } from '../../../../mongo';
import { ApplycouponController } from './applyPromoCodeController';
import { ApplycouponUseCase } from './applyPromoCodeUseCase';
import { ProductQueriesRepo } from '../../../product/repo/queries';
import { CouponQueriesRepo } from '../../../coupon/repo/queries';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const couponCommandsRepo = new CouponCommandsRepo(Mongo.getCollection('coupons'));
const couponQueriesRepo = new CouponQueriesRepo(Mongo.getCollection('coupons'));
const productQueriesRepo = new ProductQueriesRepo(Mongo.getCollection('products'));
const applycouponUseCase = new ApplycouponUseCase(
  userCommandsRepo,
  couponCommandsRepo,
  couponQueriesRepo,
  productQueriesRepo,
);
export const applycouponController = new ApplycouponController(applycouponUseCase);
