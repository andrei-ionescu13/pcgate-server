import { Mongo } from '../../../../mongo';
import { ProductService } from '../../../../services/productService';
import { UserQueriesRepo } from '../../../../user/repo/user/queries';
import { ProductCommandsRepo } from '../../../product/repo/commands';
import { ReviewCommandsRepo } from '../../repo/commands';
import { ReviewQueriesRepo } from '../../repo/queries';
import { ReviewRepo } from '../../ReviewRepo';
import { AddReviewController } from './addReviewController';
import { AddReviewUseCase } from './addReviewUseCase';

const reviewCommandsRepo = new ReviewCommandsRepo(Mongo.getCollection('reviews'));
const reviewQueriesRepo = new ReviewQueriesRepo(Mongo.getCollection('reviews'));
const productCommandsRepo = new ProductCommandsRepo(Mongo.getCollection('products'));
const userQueriesRepo = new UserQueriesRepo(Mongo.getCollection('users'));
const productService = new ProductService();
const addReviewUseCase = new AddReviewUseCase(
  reviewCommandsRepo,
  reviewQueriesRepo,
  productCommandsRepo,
  userQueriesRepo,
  productService,
);
export const addReviewController = new AddReviewController(addReviewUseCase);
