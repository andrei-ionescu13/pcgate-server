import { Mongo } from '../../../../mongo';
import { CouponCommandsRepo } from '../../../coupon/repo/commands';
import { ExchangeRatesQueriesRepo } from '../../../exchangeRates/repo/queries';
import { KeyQueriesRepo } from '../../../key/repo/queries';
import { ProductCommandsRepo } from '../../../product/repo/commands';
import { ProductQueriesRepo } from '../../../product/repo/queries';
import { UserCommandsRepo } from '../../repo/user/commands';
import { GetUserCartController } from './getUserCartController';
import { GetUserCartUseCase } from './getUserCartUseCase';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const productCommandsRepo = new ProductCommandsRepo(Mongo.getCollection('products'));
const productQueriesRepo = new ProductQueriesRepo(Mongo.getCollection('products'));
const keyQueriesRepo = new KeyQueriesRepo(Mongo.getCollection('keys'));
const couponCommandsRepo = new CouponCommandsRepo(Mongo.getCollection('coupons'));
const exchangeRatesRepo = new ExchangeRatesQueriesRepo(Mongo.getCollection('exchange_rates'));
const getUserCartUseCase = new GetUserCartUseCase(
  userCommandsRepo,
  productCommandsRepo,
  productQueriesRepo,
  keyQueriesRepo,
  couponCommandsRepo,
  exchangeRatesRepo,
);
export const getUserCartController = new GetUserCartController(getUserCartUseCase);
