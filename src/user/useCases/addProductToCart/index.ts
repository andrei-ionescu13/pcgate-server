import { ExchangeRatesRepo } from '../../../modules/exchangeRates/repo/queries';
import { ExchangeRatesModel } from '../../../modules/exchangeRates/model';
import { ProductModel } from '../../../modules/product/model';
import { ProductRepo } from '../../../modules/product/ProductRepo';
import { CartService } from '../../../services/cartService';
import { UserModel } from '../../model';
import { UserRepo } from '../../UserRepo';
import { AddProductToCartController } from './addProductToCartController';
import { AddProductToCartUseCase } from './addProductToCartUseCase';

const userRepo = new UserRepo(UserModel);
const productRepo = new ProductRepo(ProductModel);
const exchangeRatesRepo = new ExchangeRatesRepo(ExchangeRatesModel);

const cartService = new CartService();

const addProductToCartUseCase = new AddProductToCartUseCase(
  userRepo,
  productRepo,
  exchangeRatesRepo,
  cartService,
);
export const addProductToCartController = new AddProductToCartController(addProductToCartUseCase);
