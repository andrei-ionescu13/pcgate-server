import { ExchangeRatesQueriesRepo } from '../../../exchangeRates/repo/queries';
import { ChangeProductQuantityController } from './changeProductQuantityController';
import { ChangeProductQuantityUseCase } from './changeProductQuantityUseCase';
import { UserCommandsRepo } from '../../repo/user/commands';
import { ProductCommandsRepo } from '../../../product/repo/commands';
import { Mongo } from '../../../../mongo';
import { ProductQueriesRepo } from '../../../product/repo/queries';
import { KeyQueriesRepo } from '../../../key/repo/queries';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const productCommandsRepo = new ProductCommandsRepo(Mongo.getCollection('products'));
const keyQueriesRepo = new KeyQueriesRepo(Mongo.getCollection('keys'));
const productQueriesRepo = new ProductQueriesRepo(Mongo.getCollection('products'));
const exchangeRatesQueriesRepo = new ExchangeRatesQueriesRepo(
  Mongo.getCollection('exchange_rates'),
);

const changeProductQuantityUseCase = new ChangeProductQuantityUseCase(
  userCommandsRepo,
  productCommandsRepo,
  productQueriesRepo,
  keyQueriesRepo,
  exchangeRatesQueriesRepo,
);
export const changeProductQuantityController = new ChangeProductQuantityController(
  changeProductQuantityUseCase,
);
