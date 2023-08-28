import { UserModel } from '../../../auth/model';
import { UserRepo } from '../../../auth/UserRepo';
import { ProductModel } from '../../../product/model';
import { ProductRepo } from '../../../product/ProductRepo';
import { ProductService } from '../../../services/productService';
import { ReviewModel } from '../../model';
import { ReviewRepo } from '../../ReviewRepo';
import { DeleteReviewController } from './DeleteReviewController';
import { DeleteReviewUseCase } from './DeleteReviewUseCase';

const reviewRepo = new ReviewRepo(ReviewModel);
const productRepo = new ProductRepo(ProductModel);
const userRepo = new UserRepo(UserModel);
const productService = new ProductService();
const deleteReviewUseCase = new DeleteReviewUseCase(
  reviewRepo,
  productRepo,
  userRepo,
  productService,
);
export const deleteReviewController = new DeleteReviewController(deleteReviewUseCase);
