import { ExchangeRatesQueriesRepo } from '../../../exchangeRates/repo/queries';
import { RemoveProductFromCartController } from './removeProductFromCartController';
import { RemoveProductFromCartUseCase } from './removeProductFromCartUseCase';
import { UserCommandsRepo } from '../../repo/user/commands';
import { Mongo } from '../../../../mongo';
import { ProductQueriesRepo } from '../../../product/repo/queries';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const productQueriesRepo = new ProductQueriesRepo(Mongo.getCollection('products'));
const exchangeRatesQueriesRepo = new ExchangeRatesQueriesRepo(
  Mongo.getCollection('exchange_rates'),
);

const removeProductFromCartUseCase = new RemoveProductFromCartUseCase(
  userCommandsRepo,
  productQueriesRepo,
  exchangeRatesQueriesRepo,
);
export const removeProductFromCartController = new RemoveProductFromCartController(
  removeProductFromCartUseCase,
);
