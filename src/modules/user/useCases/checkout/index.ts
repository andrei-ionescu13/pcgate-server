import { CouponCommandsRepo } from '../../../coupon/repo/commands';
import { CurrencyQueriesRepo } from '../../../currency/repo/queries';
import { ExchangeRatesQueriesRepo } from '../../../exchangeRates/repo/queries';
import { KeyCommandsRepo } from '../../../key/repo/commands';
import { OrderCommandsRepo } from '../../../orders/repo/commands';
import { ProductCommandsRepo } from '../../../product/repo/commands';
import { Mongo } from '../../../../mongo';
import { UserCommandsRepo } from '../../repo/user/commands';
import { CheckoutController } from './checkoutController';
import { CheckoutUseCase } from './checkoutUseCase';
import { DiscountCommandsRepo } from '../../../discount/repo/commands';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const productCommandsRepo = new ProductCommandsRepo(Mongo.getCollection('products'));
const couponCommandsRepo = new CouponCommandsRepo(Mongo.getCollection('coupons'));
const orderCommandsRepo = new OrderCommandsRepo(Mongo.getCollection('orders'));
const keyCommandsRepo = new KeyCommandsRepo(Mongo.getCollection('keys'));
const discountCommandsRepo = new DiscountCommandsRepo(Mongo.getCollection('discounts'));
const exchangeRatesQueriesRepo = new ExchangeRatesQueriesRepo(
  Mongo.getCollection('exchange_rates'),
);
const currencyQeuriesRepo = new CurrencyQueriesRepo(Mongo.getCollection('currencies'));

const checkoutUseCase = new CheckoutUseCase(
  userCommandsRepo,
  productCommandsRepo,
  couponCommandsRepo,
  orderCommandsRepo,
  keyCommandsRepo,
  exchangeRatesQueriesRepo,
  currencyQeuriesRepo,
  discountCommandsRepo,
);
export const checkoutController = new CheckoutController(checkoutUseCase);
