import { UserCommandsRepo } from '../../repo/user/commands';
import { CouponCommandsRepo } from '../../../modules/coupon/repo/commands';
import { Mongo } from '../../../mongo';
import { CartService } from '../../../services/cartService';
import { ApplycouponController } from './applyPromoCodeController';
import { ApplycouponUseCase } from './applyPromoCodeUseCase';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const couponCommandsRepo = new CouponCommandsRepo(Mongo.getCollection('coupons'));
const cartService = new CartService();
const applycouponUseCase = new ApplycouponUseCase(
  userCommandsRepo,
  couponCommandsRepo,
  cartService,
);
export const applycouponController = new ApplycouponController(applycouponUseCase);
