import { AddProductToCartUseCase } from './addProductToCartUseCase';
import { UserCommandsRepo } from '../../repo/user/commands';
import { ExchangeRatesQueriesRepo } from '../../../exchangeRates/repo/queries';
import { DiscountCommandsRepo } from '../../../discount/repo/commands';
import { KeyQueriesRepo } from '../../../key/repo/queries';
import { ProductCommandsRepo } from '../../../product/repo/commands';
import { AddProductToCartController } from './addProductToCartController';
import { Mongo } from '../../../../mongo';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const productCommandsRepo = new ProductCommandsRepo(Mongo.getCollection('products'));
const discountCommandsRepo = new DiscountCommandsRepo(Mongo.getCollection('discounts'));
const keyQueriesRepo = new KeyQueriesRepo(Mongo.getCollection('keys'));
const exchangeRatesRepo = new ExchangeRatesQueriesRepo(Mongo.getCollection('exchange_rates'));

const addProductToCartUseCase = new AddProductToCartUseCase(
  userCommandsRepo,
  productCommandsRepo,
  discountCommandsRepo,
  keyQueriesRepo,
  exchangeRatesRepo,
);
export const addProductToCartController = new AddProductToCartController(addProductToCartUseCase);
