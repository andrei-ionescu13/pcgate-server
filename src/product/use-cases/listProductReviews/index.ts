import { ProductModel } from '../../model';
import { ProductRepo } from '../../ProductRepo';
import { ListProductReviewsController } from './ListProductReviewsController';
import { ListProductReviewsUseCase } from './ListProductReviewsUseCase';

const productRepo = new ProductRepo(ProductModel);
const listProductReviewsUseCase = new ListProductReviewsUseCase(productRepo);
export const listProductReviewsController = new ListProductReviewsController(
  listProductReviewsUseCase,
);
