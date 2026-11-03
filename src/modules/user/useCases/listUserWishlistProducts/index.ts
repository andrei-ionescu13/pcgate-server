import { Mongo } from '../../../../mongo';
import { UserQueriesRepo } from '../../repo/user/queries';
import { ListUserWishlistProductsController } from './listUserWishlistProductsController';
import { ListUserWishlistProductsUseCase } from './listUserWishlistProductsUseCase';

const userQueriesRepo = new UserQueriesRepo(Mongo.getCollection('users'));
const listUserWishlistProductsUseCase = new ListUserWishlistProductsUseCase(userQueriesRepo);
export const listUserWishlistProductsController = new ListUserWishlistProductsController(
  listUserWishlistProductsUseCase,
);
