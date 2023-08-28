import { ProductModel } from '../../../product/model';
import { ProductRepo } from '../../../product/ProductRepo';
import { UserModel } from '../../model';
import { UserRepo } from '../../UserRepo';
import { RemoveProductFromWishlistController } from './RemoveProductFromWishlistController';
import { RemoveProductFromWishlistUseCase } from './RemoveProductFromWishlistUseCase';

const userRepo = new UserRepo(UserModel);
const productRepo = new ProductRepo(ProductModel);
const removeProductFromWishlistUseCase = new RemoveProductFromWishlistUseCase(
  userRepo,
  productRepo,
);
export const removeProductFromWishlistController = new RemoveProductFromWishlistController(
  removeProductFromWishlistUseCase,
);
