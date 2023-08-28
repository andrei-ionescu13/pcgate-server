import { ExchangeRatesRepo } from '../../../exchange_rates/ExchangeRatesRepo';
import { ExchangeRatesModel } from '../../../exchange_rates/model';
import { ProductModel } from '../../../product/model';
import { ProductRepo } from '../../../product/ProductRepo';
import { CartService } from '../../../services/cartService';
import { UserModel } from '../../model';
import { UserRepo } from '../../UserRepo';
import { ChangeProductQuantityController } from './ChangeProductQuantityController';
import { ChangeProductQuantityUseCase } from './ChangeProductQuantityUseCase';

const userRepo = new UserRepo(UserModel);
const productRepo = new ProductRepo(ProductModel);
const exchangeRatesRepo = new ExchangeRatesRepo(ExchangeRatesModel);

const cartService = new CartService();

const changeProductQuantityUseCase = new ChangeProductQuantityUseCase(
  userRepo,
  productRepo,
  exchangeRatesRepo,
  cartService,
);
export const changeProductQuantityController = new ChangeProductQuantityController(
  changeProductQuantityUseCase,
);
