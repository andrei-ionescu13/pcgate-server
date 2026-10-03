import { ExchangeRatesQueriesRepo } from '../../../modules/exchangeRates/repo/queries';
import { CartService } from '../../../services/cartService';
import { ChangeProductQuantityController } from './changeProductQuantityController';
import { ChangeProductQuantityUseCase } from './changeProductQuantityUseCase';
import { UserCommandsRepo } from '../../repo/user/commands';
import { ProductCommandsRepo } from '../../../modules/product/repo/commands';
import { Mongo } from '../../../mongo';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const productCommandsRepo = new ProductCommandsRepo(Mongo.getCollection('products'));
const exchangeRatesQueriesRepo = new ExchangeRatesQueriesRepo(
  Mongo.getCollection('exchange_rates'),
);

const cartService = new CartService();

const changeProductQuantityUseCase = new ChangeProductQuantityUseCase(
  userCommandsRepo,
  productCommandsRepo,
  exchangeRatesQueriesRepo,
  cartService,
);
export const changeProductQuantityController = new ChangeProductQuantityController(
  changeProductQuantityUseCase,
);
