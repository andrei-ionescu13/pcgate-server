import { ExchangeRatesRepo } from '../../../exchange_rates/ExchangeRatesRepo';
import { ExchangeRatesModel } from '../../../exchange_rates/model';
import { ProductService } from '../../../services/productService';
import { CollectionRepo } from '../../CollectionRepo';
import { CollectionModel } from '../../model';
import { ListCollectionProductBySlugController } from './ListCollectionProductBySlugController';
import { ListCollectionProductBySlugUseCase } from './ListCollectionProductBySlugUseCase';

const collectionRepo = new CollectionRepo(CollectionModel);
const exchangeRatesRepo = new ExchangeRatesRepo(ExchangeRatesModel);
const productService = new ProductService();
const listCollectionProductBySlugUseCase = new ListCollectionProductBySlugUseCase(
  collectionRepo,
  exchangeRatesRepo,
  productService,
);
export const listCollectionProductBySlugController = new ListCollectionProductBySlugController(
  listCollectionProductBySlugUseCase,
);
