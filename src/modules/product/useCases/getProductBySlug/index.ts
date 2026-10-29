import { Mongo } from '../../../../mongo';
import { DiscountCommandsRepo } from '../../../discount/repo/commands';
import { ExchangeRatesQueriesRepo } from '../../../exchangeRates/repo/queries';
import { ProductQueriesRepo } from '../../repo/queries';
import { GetProductBySlugController } from './getProductBySlugController';
import { GetProductBySlugUseCase } from './getProductBySlugUseCase';

const productQueriesRepo = new ProductQueriesRepo(Mongo.getCollection('products'));
const discountCommandsRepo = new DiscountCommandsRepo(Mongo.getCollection('discounts'));
const exchangeRatesQueriesRepo = new ExchangeRatesQueriesRepo(
  Mongo.getCollection('exchange_rates'),
);
const getProductBySlugUseCase = new GetProductBySlugUseCase(
  productQueriesRepo,
  discountCommandsRepo,
  exchangeRatesQueriesRepo,
);
export const getProductBySlugController = new GetProductBySlugController(getProductBySlugUseCase);
