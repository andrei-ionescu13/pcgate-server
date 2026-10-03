import { ExchangeRatesQueriesRepo } from '../../../modules/exchangeRates/repo/queries';
import { ExchangeRatesModel } from '../../../modules/exchangeRates/model';
import { ProductRepo } from '../../../modules/product/ProductRepo';
import { CartService } from '../../../services/cartService';
import { UserRepo } from '../../UserRepo';
import { RemoveProductFromCartController } from './removeProductFromCartController';
import { RemoveProductFromCartUseCase } from './removeProductFromCartUseCase';
import { UserCommandsRepo } from '../../repo/user/commands';
import { Mongo } from '../../../mongo';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const exchangeRatesQueriesRepo = new ExchangeRatesQueriesRepo(
  Mongo.getCollection('exchange_rates'),
);

const cartService = new CartService();

const removeProductFromCartUseCase = new RemoveProductFromCartUseCase(
  userCommandsRepo,
  exchangeRatesQueriesRepo,
  cartService,
);
export const removeProductFromCartController = new RemoveProductFromCartController(
  removeProductFromCartUseCase,
);
