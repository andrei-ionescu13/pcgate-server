import { Mongo } from '../../../../mongo';
import { ProductQueriesRepo } from '../../repo/queries';
import { ListProductReviewsController } from './ListProductReviewsController';
import { ListProductReviewsUseCase } from './ListProductReviewsUseCase';

const productQueriesRepo = new ProductQueriesRepo(Mongo.getCollection('products'));
const listProductReviewsUseCase = new ListProductReviewsUseCase(productQueriesRepo);
export const listProductReviewsController = new ListProductReviewsController(
  listProductReviewsUseCase,
);
