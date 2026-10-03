import { userDb } from '../..';
import { UseCaseErrors } from '../../../AppError';
import { ForbiddenError } from '../../../errors';
import { CurrencyQeuriesRepoI } from '../../../modules/currency/repo/queries';
import { ExchangeRatesQueriesRepoI } from '../../../modules/exchangeRates/repo/queries';
import { KeyCommandsRepoI } from '../../../modules/key/repo/commands';
import { OrderRepo } from '../../../modules/orders/OrderRepo';
import { Result } from '../../../Result';
import { CartService } from '../../../services/cartService';
import { UseCase } from '../../../use-case';
import { UserRepo } from '../../UserRepo';
import { AddOrderRequestDto } from './addOrderRequestDto';

type Response = Result<any, UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound>;

export class AddOrderUseCase implements UseCase<AddOrderRequestDto, Response> {
  constructor(
    private userRepo: UserRepo,
    private orderRepo: OrderRepo,
    private keyCommandsRepo: KeyCommandsRepoI,
    private exchangeRatesQueriesRepo: ExchangeRatesQueriesRepoI,
    private currencyQeuriesRepo: CurrencyQeuriesRepoI,
    private cartService: CartService,
  ) {}

  execute = async (request: AddOrderRequestDto): Promise<Response> => {
    const { userId, currency: currencyCode } = request;

    try {
      const user = await this.userRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      let cart = user.cart;
      cart = await this.cartService.updateCartProducts(cart);

      if (cart.hasPriceChanged || cart.hasQuantityChanged || cart.hasUnavailable) {
        throw new ForbiddenError('');
      }

      const exchangeRates = await this.exchangeRatesQueriesRepo.listAll();
      cart = await this.cartService.convertCartPrices(cart, exchangeRates, currencyCode);
      const currency = await this.currencyQeuriesRepo.getByCode(currencyCode || 'USD');

      const orderProps = {
        ...cart,
        lineItems: cart.items,
        orderNumber: new Date().getTime,
        email: user.email,
        customer: user._id,
        currency,
      };

      for (let index = 0; index < orderProps.lineItems.length; index++) {
        const keys = await this.keyCommandsRepo.getRandomKeysForProduct(
          orderProps.lineItems[index].productId,
          orderProps.lineItems[index].quantity,
        );
        orderProps.lineItems[index].keys = keys.map((key) => key._id);
        await Promise.all(
          keys.map((key) =>
            this.keyCommandsRepo.updateKey(key._id, { availability: 'unavailable' }),
          ),
        );
      }

      delete orderProps._id;
      delete orderProps.items;

      const order = await this.orderRepo.createOrder(orderProps);
      const promises: Promise<any>[] = [];

      order.lineItems.forEach((item) =>
        item.keys.forEach((key) => {
          const libraryItem = {
            product: item.product,
            key,
          };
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
      return left(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
