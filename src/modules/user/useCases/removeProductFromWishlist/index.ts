import { ProductQueriesRepo } from '../../../product/repo/queries';
import { Mongo } from '../../../../mongo';
import { UserCommandsRepo } from '../../repo/user/commands';
import { RemoveProductFromWishlistUseCase } from './removeProductFromWishlistUseCase';
import { RemoveProductFromWishlistController } from './removeProductFromWishlistController';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const productQueriesRepo = new ProductQueriesRepo(Mongo.getCollection('products'));
const removeProductFromWishlistUseCase = new RemoveProductFromWishlistUseCase(
  userCommandsRepo,
  productQueriesRepo,
);
export const removeProductFromWishlistController = new RemoveProductFromWishlistController(
  removeProductFromWishlistUseCase,
);
