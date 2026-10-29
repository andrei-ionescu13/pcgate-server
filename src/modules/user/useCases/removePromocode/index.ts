import { Mongo } from '../../../../mongo';
import { UserCommandsRepo } from '../../repo/user/commands';
import { RemoveCouponController } from './removePromocodeController';
import { RemovecouponUseCase } from './RemovePromocodeUseCase';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const removecouponUseCase = new RemovecouponUseCase(userCommandsRepo);
export const removeCouponController = new RemoveCouponController(removecouponUseCase);
