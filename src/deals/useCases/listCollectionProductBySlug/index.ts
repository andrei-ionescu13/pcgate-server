import { ExchangeRatesRepo } from '../../../exchange_rates/ExchangeRatesRepo';
import { ExchangeRatesModel } from '../../../exchange_rates/model';
import { ProductService } from '../../../services/productService';
import { DealRepo } from '../../dealRepo';
import { DealModel } from '../../model';
import { ListDealProductBySlugController } from './ListCollectionProductBySlugController';
import { ListDealProductBySlugUseCase } from './ListCollectionProductBySlugUseCase';

const dealRepo = new DealRepo(DealModel);
const exchangeRatesRepo = new ExchangeRatesRepo(ExchangeRatesModel);
const productService = new ProductService();
const listDealProductBySlugUseCase = new ListDealProductBySlugUseCase(
  dealRepo,
  exchangeRatesRepo,
  productService,
);
export const listDealProductBySlugController = new ListDealProductBySlugController(
  listDealProductBySlugUseCase,
);
