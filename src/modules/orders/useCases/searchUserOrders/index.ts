import { Mongo } from '../../../../mongo';
import { UserQueriesRepo } from '../../../../user/repo/user/queries';
import { OrderQueriesRepo, OrderQueriesRepoI } from '../../repo/queries';
import { SearchUserOrdersController } from './SearchUserOrdersController';
import { SearchUserOrdersUseCase } from './SearchUserOrdersUseCase';

const userQueriesRepo = new UserQueriesRepo(Mongo.getCollection('users'));
const orderQueriesRepoI = new OrderQueriesRepo(Mongo.getCollection('orders'));
const searchOrdersUseCase = new SearchUserOrdersUseCase(userQueriesRepo, orderQueriesRepoI);
export const searchOrdersController = new SearchUserOrdersController(searchOrdersUseCase);
