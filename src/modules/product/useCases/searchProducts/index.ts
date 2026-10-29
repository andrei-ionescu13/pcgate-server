import { SearchProductsController } from './SearchProductsController';
import { SearchProductsUseCase } from './SearchProductsUseCase';
import { ProductQueriesRepo } from '../../repo/queries';
import { Mongo } from '../../../../mongo';
import { DiscountCommandsRepo } from '../../../discount/repo/commands';
import { ExchangeRatesQueriesRepo } from '../../../exchangeRates/repo/queries';

const productQueriesRepo = new ProductQueriesRepo(Mongo.getCollection('products'));
const discountCommandsRepo = new DiscountCommandsRepo(Mongo.getCollection('discounts'));
const exchangeRatesQueriesRepo = new ExchangeRatesQueriesRepo(
  Mongo.getCollection('exchange_rates'),
);
const searchProductsUseCase = new SearchProductsUseCase(
  productQueriesRepo,
  discountCommandsRepo,
  exchangeRatesQueriesRepo,
);
export const searchProductsController = new SearchProductsController(searchProductsUseCase);
