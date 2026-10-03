import { Mongo } from '../../../../mongo';
import { ProductService } from '../../../../services/productService';
import { UserCommandsRepo } from '../../../../user/repo/user/commands';
import { ProductCommandsRepo } from '../../../product/repo/commands';
import { ReviewCommandsRepo } from '../../repo/commands';
import { ReviewQueriesRepo } from '../../repo/queries';
import { ReviewRepo } from '../../ReviewRepo';
import { DeleteReviewController } from './deleteReviewController';
import { DeleteReviewUseCase } from './deleteReviewUseCase';

const reviewCommandsRepo = new ReviewCommandsRepo(Mongo.getCollection('reviews'));
const reviewQueriesRepo = new ReviewQueriesRepo(Mongo.getCollection('reviews'));
const productCommandsRepo = new ProductCommandsRepo(Mongo.getCollection('products'));
const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const productService = new ProductService();
const deleteReviewUseCase = new DeleteReviewUseCase(
  reviewCommandsRepo,
  reviewQueriesRepo,
  productCommandsRepo,
  userCommandsRepo,
  productService,
);
export const deleteReviewController = new DeleteReviewController(deleteReviewUseCase);
