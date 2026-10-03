import { ExchangeRatesQueriesRepo } from '../../../modules/exchangeRates/repo/queries';
import { ExchangeRatesModel } from '../../../modules/exchangeRates/model';
import { ProductRepo } from '../../../modules/product/ProductRepo';
import { CartService } from '../../../services/cartService';
import { UserCommandsRepo } from '../../repo/user/commands';
import { Mongo } from '../../../mongo';
import { GetUserCartController } from './GetUserCartController';
import { GetUserCartUseCase } from './getUserCartUseCase';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const exchangeRatesQueriesRepo = new ExchangeRatesQueriesRepo(ExchangeRatesModel);
const cartService = new CartService();
const getUserCartUseCase = new GetUserCartUseCase(
  userCommandsRepo,
  exchangeRatesQueriesRepo,
  cartService,
);
export const getUserCartController = new GetUserCartController(getUserCartUseCase);
