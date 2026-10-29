import { Mongo } from '../../../../mongo';
import { DiscountCommandsRepo } from '../../../discount/repo/commands';
import { ExchangeRatesQueriesRepo } from '../../../exchangeRates/repo/queries';
import { ProductCommandsRepo } from '../../repo/commands';
import { ProductQueriesRepo } from '../../repo/queries';
import { ListNewReleasesController } from './listNewReleasesController';
import { ListNewReleasesUseCase } from './listNewReleasesUseCase';

const productQueriesRepo = new ProductQueriesRepo(Mongo.getCollection('products'));
const discountCommandsRepo = new DiscountCommandsRepo(Mongo.getCollection('discounts'));
const exchangeRatesQueriesRepo = new ExchangeRatesQueriesRepo(
  Mongo.getCollection('exchange_rates'),
);
const listNewReleasesUseCase = new ListNewReleasesUseCase(
  productQueriesRepo,
  discountCommandsRepo,
  exchangeRatesQueriesRepo,
);

export const listNewReleasesController = new ListNewReleasesController(listNewReleasesUseCase);
