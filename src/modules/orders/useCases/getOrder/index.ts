import { Mongo } from '../../../../mongo';
import { UserQueriesRepo } from '../../../user/repo/user/queries';
import { OrderQueriesRepo } from '../../repo/queries';
import { GetOrderController } from './GetOrderController';
import { GetOrderUseCase } from './GetOrderUseCase';

const userQueriesRepo = new UserQueriesRepo(Mongo.getCollection('users'));
const keyQueriesRepo = new OrderQueriesRepo(Mongo.getCollection('keys'));
const getUserOrderUseCase = new GetOrderUseCase(userQueriesRepo, keyQueriesRepo);
export const getUserOrderController = new GetOrderController(getUserOrderUseCase);
