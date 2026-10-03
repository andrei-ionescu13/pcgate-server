import { Mongo } from '../../../../mongo';
import { ProductRepo } from '../../ProductRepo';
import { ProductQueriesRepo } from '../../repo/queries';
import { GetProductBySlugController } from './getProductBySlugController';
import { GetProductBySlugUseCase } from './getProductBySlugUseCase';

const productQueriesRepo = new ProductQueriesRepo(Mongo.getCollection('products'));
const getProductBySlugUseCase = new GetProductBySlugUseCase(productQueriesRepo);
export const getProductBySlugController = new GetProductBySlugController(getProductBySlugUseCase);
