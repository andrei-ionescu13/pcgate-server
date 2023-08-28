import { userDb } from '../..';
import { AppError } from '../../../AppError';
import { CurrencyRepo } from '../../../currency/CurrencyRepo';
import { ForbiddenError } from '../../../errors';
import { ExchangeRatesRepo } from '../../../exchange_rates/ExchangeRatesRepo';
import { KeyRepo } from '../../../key/KeyRepo';
import { OrderRepo } from '../../../orders/OrderRepo';
import { Either, Result, left, right } from '../../../Result';
import { CartService } from '../../../services/cartService';
import { UseCase } from '../../../use-case';
import { UserRepo } from '../../UserRepo';
import { AddOrderRequestDto } from './AddOrderRequestDto';

type Response = Either<AppError.UnexpectedError | AppError.NotFound, Result<any>>;

export class AddOrderUseCase implements UseCase<AddOrderRequestDto, Response> {
  constructor(
    private userRepo: UserRepo,
    private orderRepo: OrderRepo,
    private keyRepo: KeyRepo,
    private exchangeRatesRepo: ExchangeRatesRepo,
    private currencyRepo: CurrencyRepo,
    private cartService: CartService,
  ) {}

  execute = async (request: AddOrderRequestDto): Promise<Response> => {
    const { userId, currency } = request;

    try {
      const user = await this.userRepo.getUser(userId);
      const found = !!user;

      if (!found) {
        return left(new AppError.NotFound('User not found'));
      }

      let cart = user.cart;
      cart = await this.cartService.updateCartProducts(cart);

      if (cart.hasPriceChanged || cart.hasQuantityChanged || cart.hasUnavailable) {
        throw new ForbiddenError('');
      }

      const exchangeRates = await this.exchangeRatesRepo.listAll();
      cart = await this.cartService.convertCartPrices(cart, exchangeRates, currency);
      const currencyDoc = await this.currencyRepo.getByCode(currency || 'USD');
      const orderProps = {
        ...cart,
        lineItems: cart.items,
        orderNumber: '123456789',
        email: user.email,
        customer: user._id,
        currency: currencyDoc,
      };

      for (let index = 0; index < orderProps.lineItems.length; index++) {
        const keys = await this.keyRepo.getRandomKeysForProduct(
          orderProps.lineItems[index].productId,
          orderProps.lineItems[index].quantity,
        );
        orderProps.lineItems[index].keys = keys.map((key) => key._id);
        await Promise.all(
          keys.map((key) => this.keyRepo.updateKey(key._id, { availability: 'unavailable' })),
        );
      }

      delete orderProps._id;
      delete orderProps.items;

      const order = await this.orderRepo.createOrder(orderProps);
      const promises: Promise<any>[] = [];
      console.log(order.lineItems);
      order.lineItems.forEach((item) =>
        item.keys.forEach((key) => {
          const libraryItem = {
            product: item.product,
            key,
          };
          console.log(libraryItem);
          promises.push(this.userRepo.addUserLibraryItem(user._id, libraryItem));
        }),
      );

      await Promise.all(promises);
      cart = {
        ...cart,
        discounts: [],
        itemCount: 0,
        items: [],
        originalTotalPrice: 0,
        totalDiscount: 0,
        totalPrice: 0,
      };
      await userDb.updateUser(user._id, { cart });
      await userDb.addOrder(user._id, order._id);

      return right(Result.ok<any>(cart));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
