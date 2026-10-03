import { ExchangeRatesModel } from '../../../exchangeRates/model';
import { ExchangeRatesQueriesRepo } from '../../../exchangeRates/repo/queries';
import { Mongo } from '../../../../mongo';
import { ProductService } from '../../../../services/productService';
import { DealQueriesRepo } from '../../repo/queries';
import { ListDealProductsBySlugController } from './ListCollectionProductsBySlugController';
import { ListDealProductsBySlugUseCase } from './ListCollectionProductsBySlugUseCase';

const dealQueriesRepo = new DealQueriesRepo(Mongo.getCollection('deals'));
const exchangeRatesQueriesRepo = new ExchangeRatesQueriesRepo(
  Mongo.getCollection('exchange_rates'),
);
const productService = new ProductService();
const listDealProductsBySlugUseCase = new ListDealProductsBySlugUseCase(
  dealQueriesRepo,
  exchangeRatesQueriesRepo,
  productService,
);
export const listDealProductsBySlugController = new ListDealProductsBySlugController(
  listDealProductsBySlugUseCase,
);
