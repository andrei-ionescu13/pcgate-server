import { UserModel } from '../../model';
import { UserRepo } from '../../UserRepo';
import { ListUserWishlistProductsController } from './ListUserWishlistProductsController';
import { ListUserWishlistProductsUseCase } from './ListUserWishlistProductsUseCase';
//TODO: make it work lol
const userRepo = new UserRepo(UserModel);
const listUserWishlistProductsUseCase = new ListUserWishlistProductsUseCase(userRepo);
export const listUserWishlistProductsController = new ListUserWishlistProductsController(
  listUserWishlistProductsUseCase,
);
