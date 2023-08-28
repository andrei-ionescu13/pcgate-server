import { ProductModel } from '../../../product/model';
import { ProductRepo } from '../../../product/ProductRepo';
import { UserModel } from '../../model';
import { UserRepo } from '../../UserRepo';
import { AddProductToWishlistController } from './AddProductToWishlistController';
import { AddProductToWishlistUseCase } from './AddProductToWishlistUseCase';

const userRepo = new UserRepo(UserModel);
const productRepo = new ProductRepo(ProductModel);
const addProductToWishlistUseCase = new AddProductToWishlistUseCase(userRepo, productRepo);
export const addProductToWishlistController = new AddProductToWishlistController(
  addProductToWishlistUseCase,
);
