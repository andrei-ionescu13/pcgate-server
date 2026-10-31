import { Mongo } from '../../../../mongo';
import { UserQueriesRepo } from '../../../user/repo/user/queries';
import { OrderQueriesRepo } from '../../repo/queries';
import { GetOrderController } from './GetOrderController';
import { GetOrderUseCase } from './GetOrderUseCase';

const userQueriesRepo = new UserQueriesRepo(Mongo.getCollection('users'));
const orderQueriesRepo = new OrderQueriesRepo(Mongo.getCollection('orders'));
const getUserOrderUseCase = new GetOrderUseCase(userQueriesRepo, orderQueriesRepo);
export const getUserOrderController = new GetOrderController(getUserOrderUseCase);
