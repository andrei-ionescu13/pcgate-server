import { ProductRepo } from '../../../modules/product/ProductRepo';
import { ProductQueriesRepo } from '../../../modules/product/repo/queries';
import { Mongo } from '../../../mongo';
import { UserCommandsRepo } from '../../repo/user/commands';
import { AddProductToWishlistController } from './addProductToWishlistController';
import { AddProductToWishlistUseCase } from './addProductToWishlistUseCase';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const productQueriesRepo = new ProductQueriesRepo(Mongo.getCollection('products'));
const addProductToWishlistUseCase = new AddProductToWishlistUseCase(
  userCommandsRepo,
  productQueriesRepo,
);
export const addProductToWishlistController = new AddProductToWishlistController(
  addProductToWishlistUseCase,
);
