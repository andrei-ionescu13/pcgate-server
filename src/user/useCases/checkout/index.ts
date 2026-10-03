import { CurrencyRepo } from '../../../modules/currency/CurrencyRepo';
import { CurrencyModel } from '../../../modules/currency/model';
import { ExchangeRatesRepo } from '../../../modules/exchangeRates/repo/queries';
import { ExchangeRatesModel } from '../../../modules/exchangeRates/model';
import { KeyModel } from '../../../key';
import { KeyRepo } from '../../../key/KeyRepo';
import { OrderModel } from '../../../modules/orders/model';
import { OrderRepo } from '../../../modules/orders/OrderRepo';
import { CartService } from '../../../services/cartService';
import { UserModel } from '../../model';
import { UserRepo } from '../../UserRepo';
import { CheckoutController } from './checkoutController';
import { CheckoutUseCase } from './checkoutUseCase';

const userRepo = new UserRepo(UserModel);
const orderRepo = new OrderRepo(OrderModel);
const keyRepo = new KeyRepo(KeyModel);
const exchangeRatesRepo = new ExchangeRatesRepo(ExchangeRatesModel);
const currencyRepo = new CurrencyRepo(CurrencyModel);

const cartService = new CartService();

const checkoutUseCase = new CheckoutUseCase(
  userRepo,
  orderRepo,
  keyRepo,
  exchangeRatesRepo,
  currencyRepo,
  cartService,
);
export const checkoutController = new CheckoutController(checkoutUseCase);
