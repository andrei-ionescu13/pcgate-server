import { UserModel } from '../../../auth/model';
import { UserRepo } from '../../../auth/UserRepo';
import { ProductModel } from '../../../product/model';
import { ProductRepo } from '../../../product/ProductRepo';
import { ProductService } from '../../../services/productService';
import { ReviewModel } from '../../model';
import { ReviewRepo } from '../../ReviewRepo';
import { AddReviewController } from './AddReviewController';
import { AddReviewUseCase } from './AddReviewUseCase';

const reviewRepo = new ReviewRepo(ReviewModel);
const productRepo = new ProductRepo(ProductModel);
const userRepo = new UserRepo(UserModel);
const productService = new ProductService();
const addReviewUseCase = new AddReviewUseCase(reviewRepo, productRepo, userRepo, productService);
export const addReviewController = new AddReviewController(addReviewUseCase);
