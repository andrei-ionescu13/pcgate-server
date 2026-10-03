import { ProductQueriesRepo } from '../../../modules/product/repo/queries';
import { Mongo } from '../../../mongo';
import { UserCommandsRepo } from '../../repo/user/commands';
import { UserRepo } from '../../UserRepo';
import { RemoveProductFromWishlistController } from './RemoveProductFromWishlistController';
import { RemoveProductFromWishlistUseCase } from './removeProductFromWishlistUseCase';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const productQueriesRepo = new ProductQueriesRepo(Mongo.getCollection('products'));
const removeProductFromWishlistUseCase = new RemoveProductFromWishlistUseCase(
  userCommandsRepo,
  productQueriesRepo,
);
export const removeProductFromWishlistController = new RemoveProductFromWishlistController(
  removeProductFromWishlistUseCase,
);
