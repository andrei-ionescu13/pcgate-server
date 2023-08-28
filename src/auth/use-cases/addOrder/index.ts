import { CurrencyRepo } from '../../../currency/CurrencyRepo';
import { CurrencyModel } from '../../../currency/model';
import { ExchangeRatesRepo } from '../../../exchange_rates/ExchangeRatesRepo';
import { ExchangeRatesModel } from '../../../exchange_rates/model';
import { KeyModel } from '../../../key';
import { KeyRepo } from '../../../key/KeyRepo';
import { OrderModel } from '../../../orders/model';
import { OrderRepo } from '../../../orders/OrderRepo';
import { CartService } from '../../../services/cartService';
import { UserModel } from '../../model';
import { UserRepo } from '../../UserRepo';
import { AddOrderController } from './AddOrderController';
import { AddOrderUseCase } from './AddOrderUseCase';

const userRepo = new UserRepo(UserModel);
const orderRepo = new OrderRepo(OrderModel);
const keyRepo = new KeyRepo(KeyModel);
const exchangeRatesRepo = new ExchangeRatesRepo(ExchangeRatesModel);
const currencyRepo = new CurrencyRepo(CurrencyModel);

const cartService = new CartService();

const addOrderUseCase = new AddOrderUseCase(
  userRepo,
  orderRepo,
  keyRepo,
  exchangeRatesRepo,
  currencyRepo,
  cartService,
);
export const addOrderController = new AddOrderController(addOrderUseCase);
