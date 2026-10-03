import { ProductRepo } from '../../ProductRepo';
import { SearchProductsController } from './SearchProductsController';
import { SearchProductsUseCase } from './SearchProductsUseCase';
import { ProductQueriesRepo } from '../../repo/queries';
import { Mongo } from '../../../../mongo';

const productQueriesRepo = new ProductQueriesRepo(Mongo.getCollection('products'));
const searchProductsUseCase = new SearchProductsUseCase(productQueriesRepo);
export const searchProductsController = new SearchProductsController(searchProductsUseCase);
