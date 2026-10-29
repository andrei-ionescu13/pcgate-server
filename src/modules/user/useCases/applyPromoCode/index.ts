import { UserCommandsRepo } from '../../repo/user/commands';
import { CouponCommandsRepo } from '../../../coupon/repo/commands';
import { Mongo } from '../../../../mongo';
import { ApplycouponController } from './applyPromoCodeController';
import { ApplycouponUseCase } from './applyPromoCodeUseCase';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const couponCommandsRepo = new CouponCommandsRepo(Mongo.getCollection('coupons'));
const applycouponUseCase = new ApplycouponUseCase(userCommandsRepo, couponCommandsRepo);
export const applycouponController = new ApplycouponController(applycouponUseCase);
