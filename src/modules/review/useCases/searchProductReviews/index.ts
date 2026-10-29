import { Mongo } from '../../../../mongo';
import { ProductQueriesRepo } from '../../../product/repo/queries';
import { ReviewQueriesRepo } from '../../repo/queries';
import { SearchProductReviewsController } from './searchProductReviewsController';
import { SearchProductReviewsUseCase } from './searchProductReviewsUseCase';

const productQueriesRepo = new ProductQueriesRepo(Mongo.getCollection('products'));
const reviewQueriesRepo = new ReviewQueriesRepo(Mongo.getCollection('reviews'));

const searchProductReviewsUseCase = new SearchProductReviewsUseCase(
  productQueriesRepo,
  reviewQueriesRepo,
);
export const searchProductReviewsController = new SearchProductReviewsController(
  searchProductReviewsUseCase,
);
