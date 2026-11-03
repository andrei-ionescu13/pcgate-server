import { Mongo } from '../../../../mongo';
import { ProductQueriesRepo } from '../../../product/repo/queries';
import { UserCommandsRepo } from '../../repo/user/commands';
import { RemoveCouponController } from './removePromocodeController';
import { RemovecouponUseCase } from './RemovePromocodeUseCase';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const productQueriesRepo = new ProductQueriesRepo(Mongo.getCollection('products'));
const removecouponUseCase = new RemovecouponUseCase(userCommandsRepo, productQueriesRepo);
export const removeCouponController = new RemoveCouponController(removecouponUseCase);
