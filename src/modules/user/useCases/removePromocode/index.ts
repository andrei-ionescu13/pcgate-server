import { Mongo } from '../../../../mongo';
import { CartService } from '../../../services/cartService';
import { UserCommandsRepo } from '../../repo/user/commands';
import { RemovecouponController } from './RemovePromocodeController';
import { RemovecouponUseCase } from './RemovePromocodeUseCase';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const cartService = new CartService();
const removecouponUseCase = new RemovecouponUseCase(userCommandsRepo, cartService);
export const removecouponController = new RemovecouponController(removecouponUseCase);
