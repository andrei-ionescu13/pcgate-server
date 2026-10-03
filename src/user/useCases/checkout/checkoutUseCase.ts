import { userDb } from '../..';
import { AppError } from '../../../AppError';
import { CLIENT_URL, STRIPE_SECRET_KEY } from '../../../constants';
import { CurrencyRepo } from '../../../modules/currency/CurrencyRepo';
import { ForbiddenError } from '../../../errors';
import { ExchangeRatesRepo } from '../../../modules/exchangeRates/repo/queries';
import { KeyRepo } from '../../../key/KeyRepo';
import { OrderRepo } from '../../../modules/orders/OrderRepo';
import { Either, Result, left, right } from '../../../Result';
import { CartService } from '../../../services/cartService';
import { UseCase } from '../../../use-case';
import { UserRepo } from '../../UserRepo';
import { CheckoutRequestDto } from './checkoutRequestDto';

const stripe = require('stripe')(STRIPE_SECRET_KEY);

type Response = Either<UseCaseErrors.UnexpectedError, Result<any>>;

export class CheckoutUseCase implements UseCase<CheckoutRequestDto, Response> {
  constructor(
    private userRepo: UserRepo,
    private orderRepo: OrderRepo,
    private keyRepo: KeyRepo,
    private exchangeRatesRepo: ExchangeRatesRepo,
    private currencyRepo: CurrencyRepo,
    private cartService: CartService,
  ) {}

  execute = async (request: CheckoutRequestDto): Promise<Response> => {
    const { userId, currency: currencyCode } = request;

    try {
      const user = await this.userRepo.getUser(userId);
      const found = !!user;

      if (!found) {
        return left(new UseCaseErrors.NotFound('User not found'));
      }

      let cart = user.cart;
      //update the products
      cart = await this.cartService.updateCartProducts(cart);

      if (cart.hasPriceChanged || cart.hasQuantityChanged || cart.hasUnavailable) {
        //todo change this show an error message to user on client
        throw new ForbiddenError('');
      }

      const exchangeRates = await this.exchangeRatesRepo.listAll();
      cart = await this.cartService.convertCartPrices(cart, exchangeRates, currencyCode);
      const currency = await this.currencyRepo.getByCode(currencyCode || 'USD');

      if (!currency) {
        return left(new UseCaseErrors.NotFound('Currency not found'));
      }

      const orderProps = {
        ...cart,
        lineItems: cart.items,
        orderNumber: new Date().getTime(),
        email: user.email,
        customer: user._id,
        currency: currency.code,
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

      // const promises: Promise<any>[] = [];

      // orderProps.lineItems.forEach((item) =>
      //   item.keys.forEach((key) => {
      //     const libraryItem = {
      //       product: item.product,
      //       key,
      //     };
      //     promises.push(this.userRepo.addUserLibraryItem(user._id, libraryItem));
      //   }),
      // );

      // await Promise.all(promises);

      cart = {
        ...cart,
        discounts: [],
        itemCount: 0,
        items: [],
        originalTotalPrice: 0,
        totalDiscount: 0,
        totalPrice: 0,
      };

      const stripeLineItems = orderProps.lineItems.map((item) => ({
        price_data: {
          currency: orderProps.currency,
          unit_amount: (item.finalPrice * 100).toFixed(),
          product_data: {
            name: item.product.title,
          },
        },
        quantity: item.quantity,
      }));

      const session = await stripe.checkout.sessions.create({
        line_items: stripeLineItems,
        mode: 'payment',
        success_url: `${CLIENT_URL}/checkout/{CHECKOUT_SESSION_ID}`,
        cancel_url: CLIENT_URL,
      });

      orderProps.stripeId = session.id;

      const order = await this.orderRepo.createOrder(orderProps);
      await userDb.updateUser(user._id, { cart });
      await userDb.addOrder(user._id, order._id);

      return right(Result.ok(session.url));
    } catch (error) {
      console.log(error);
      return left(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
