import { ExchangeRatesQueriesRepo } from '../../../exchangeRates/repo/queries';
import { Mongo } from '../../../../mongo';
import { DealQueriesRepo } from '../../repo/queries';
import { ListDealProductsBySlugController } from './ListCollectionProductsBySlugController';
import { ListDealProductsBySlugUseCase } from './ListCollectionProductsBySlugUseCase';
import { DiscountCommandsRepo } from '../../../discount/repo/commands';

const dealQueriesRepo = new DealQueriesRepo(Mongo.getCollection('deals'));
const discountCommandsRepo = new DiscountCommandsRepo(Mongo.getCollection('discounts'));
const exchangeRatesQueriesRepo = new ExchangeRatesQueriesRepo(
  Mongo.getCollection('exchange_rates'),
);
const listDealProductsBySlugUseCase = new ListDealProductsBySlugUseCase(
  dealQueriesRepo,
  discountCommandsRepo,
  exchangeRatesQueriesRepo,
);
export const listDealProductsBySlugController = new ListDealProductsBySlugController(
  listDealProductsBySlugUseCase,
);
