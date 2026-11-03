import { UseCaseErrors } from '../../../../useCaseErrors';
import { CLIENT_URL, STRIPE_SECRET_KEY } from '../../../../constants';
import { ForbiddenError } from '../../../../errors';
import { DomainValidationError } from '../../../blog/article/domain/status';
import { CouponCommandsRepoI } from '../../../coupon/repo/commands';
import { CurrencyQueriesRepoI } from '../../../currency/repo/queries';
import { ExchangeRatesQueriesRepoI } from '../../../exchangeRates/repo/queries';
import { Key } from '../../../key/domain/key';
import { KeyCommandsRepoI } from '../../../key/repo/commands';
import { CreateOrderProps, Order, OrderProps } from '../../../orders/domain/order';
import { OrderFulfillmentStatus } from '../../../orders/domain/orderFulfillmentStatus';
import { CreateOrderLineItemProps, OrderLineItem } from '../../../orders/domain/orderLineItem';
import { OrderPaymentStatus } from '../../../orders/domain/orderPaymentStatus';
import { OrderStatus } from '../../../orders/domain/orderStatus';
import { OrderCommandsRepoI } from '../../../orders/repo/commands';
import { ProductCommandsRepoI } from '../../../product/repo/commands';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UseCaseError } from '../../../../useCaseError';
import { Cart } from '../../domain/cart';
import { CartLineItem } from '../../domain/cartLineItem';
import { User } from '../../domain/user';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { CheckoutRequestDto } from './checkoutRequestDto';
import { Discount } from '../../../discount/domain/discount';
import { DiscountCommandsRepoI } from '../../../discount/repo/commands';

export namespace CheckoutErrors {
  export class CardHasInvalidProducts extends UseCaseError {
    constructor() {
      super('Cart has invalid products');
    }
  }

  export class ProductsNotAvailable extends UseCaseError {
    constructor() {
      super('Cart has unavailable products');
    }
  }
}

const stripe = require('stripe')(STRIPE_SECRET_KEY);

type Response = Result<any, UseCaseErrors.UnexpectedError>;

export class CheckoutUseCase implements UseCase<CheckoutRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private productCommandsRepo: ProductCommandsRepoI,
    private couponCommandsRepo: CouponCommandsRepoI,
    private orderCommandsRepo: OrderCommandsRepoI,
    private keyCommandsRepo: KeyCommandsRepoI,
    private exchangeRatesQueriesRepo: ExchangeRatesQueriesRepoI,
    private currencyQueriesRepo: CurrencyQueriesRepoI,
    private discountCommandsRepo: DiscountCommandsRepoI,
  ) {}

  async retrieveKeys(
    items: CartLineItem[],
  ): Promise<Result<Record<string, string[]>, UseCaseErrors.DomainValidation>> {
    const productKeysMap: Record<string, string[]> = {};
    let allKeys: Key[] = [];

    for (const item of items) {
      const keys = await this.keyCommandsRepo.getRandomKeysForProduct(
        item.product,
        item.quantity.value,
      );
      if (keys.length !== item.quantity.value) {
        return Result.fail(new CheckoutErrors.ProductsNotAvailable());
      }

      productKeysMap[item.product] = keys.map((key) => key._id);
      allKeys = [...allKeys, ...keys];
    }

    for (const key of allKeys) {
      key.setToUnavalable();
    }

    // await this.keyCommandsRepo.saveMultiple(allKeys);
    return Result.ok(productKeysMap);
  }

  async createOrderItem(
    cartItem: CartLineItem,
    productKeysMap: Record<string, string[]>,
  ): Promise<Result<OrderLineItem, UseCaseErrors.NotFound | DomainValidationError>> {
    const product = await this.productCommandsRepo.getProduct(cartItem.product);
    if (!product) {
      return Result.fail(new UseCaseErrors.NotFound('Product not found'));
    }

    const props: CreateOrderLineItemProps = {
      keys: productKeysMap[cartItem.product],
      linePrice: cartItem.linePrice,
      originalLinePrice: cartItem.originalLinePrice,
      originalPrice: cartItem.originalPrice,
      price: cartItem.price,
      quantity: cartItem.quantity,
      product: product._id,
      coupon: cartItem.coupon,
      discount: cartItem.discount,
    };

    if (cartItem.discount) {
      const discount = await this.discountCommandsRepo.getActiveDiscountByProduct(cartItem.product);
      if (!discount) {
        return Result.fail(new UseCaseErrors.NotFound('Discount not found'));
      }
    }

    if (cartItem.coupon) {
      const coupon = await this.couponCommandsRepo.getCoupon(cartItem.coupon);
      if (!coupon) {
        return Result.fail(new UseCaseErrors.NotFound('Coupon not found'));
      }
    }

    return OrderLineItem.create(props);
  }

  async createOrder({
    cart,
    productKeysMap,
    user,
    currencyCode,
    stripeId,
  }: {
    cart: Cart;
    productKeysMap: Record<string, string[]>;
    user: User;
    currencyCode: string;
    stripeId: string;
  }): Promise<Result<Order, UseCaseErrors.NotFound | DomainValidationError>> {
    const promises = cart.items.map((cartItem) => this.createOrderItem(cartItem, productKeysMap));
    const results = await Promise.all(promises);
    const orderLineItemsOrError = Result.combine(results);

    if (orderLineItemsOrError.error) {
      return Result.fail(orderLineItemsOrError.error);
    }

    const orderLineItems = orderLineItemsOrError.value;
    const fulfillmentStatusOrError = OrderFulfillmentStatus.create();
    const paymentStatusOrError = OrderPaymentStatus.create();
    const statusOrError = OrderStatus.create();
    const combinedResult = Result.combine([
      fulfillmentStatusOrError,
      paymentStatusOrError,
      statusOrError,
    ]);

    if (combinedResult.isErr()) {
      return Result.fail(new UseCaseErrors.DomainValidation(combinedResult.error.message));
    }

    const [fulfillmentStatus, paymentStatus, status] = combinedResult.value;

    const orderProps: CreateOrderProps = {
      lineItems: orderLineItems,
      orderNumber: new Date().getTime().toString(),
      user: user._id,
      currency: currencyCode,
      itemCount: cart.itemCount,
      fulfillmentStatus,
      paymentStatus,
      status,
      totalDiscount: cart.totalDiscount,
      totalPrice: cart.totalPrice,
      stripeId,
    };

    return Order.create(orderProps);
  }

  execute = async (request: CheckoutRequestDto): Promise<Response> => {
    const { userId, currency: currencyCode } = request;

    try {
      const user = await this.userCommandsRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      let cart = user.cart;
      const products = await this.productCommandsRepo.listProductsByIds(
        cart.items.map((item) => item.product),
      );
      cart.syncProducts(products);

      if (cart.hasUnavailable) {
        return Result.fail(new CheckoutErrors.CardHasInvalidProducts());
      }

      if (cart.coupon) {
        const coupon = await this.couponCommandsRepo.getCoupon(cart.coupon);
        cart.applyCoupon(coupon, user);
      }

      if (currencyCode) {
        const currency = await this.currencyQueriesRepo.getByCode(currencyCode);
        if (!currency) {
          return Result.fail(new UseCaseErrors.NotFound('Currency not found'));
        }

        const exchangeRate = await this.exchangeRatesQueriesRepo.getExchangeRate(currencyCode);
        if (!exchangeRate) {
          return Result.fail(new UseCaseErrors.NotFound('Exchange rate not found'));
        }

        cart.convertPrices(exchangeRate.value);
      }

      const retrieveKeysResult = await this.retrieveKeys(cart.items);
      if (retrieveKeysResult.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(retrieveKeysResult.error.message));
      }

      const productKeysMap = retrieveKeysResult.value;

      const stripeLineItems = cart.items.map((item) => ({
        price_data: {
          currency: currencyCode || 'USD',
          unit_amount: (item.finalPrice.value * 100).toFixed(),
          product_data: {
            name: products.find((product) => product._id === item.product).title.value,
          },
        },
        quantity: item.quantity.value,
      }));

      const session = await stripe.checkout.sessions.create({
        line_items: stripeLineItems,
        mode: 'payment',
        success_url: `${CLIENT_URL}/checkout/{CHECKOUT_SESSION_ID}`,
        cancel_url: CLIENT_URL,
      });

      const createOrderResult = await this.createOrder({
        cart,
        currencyCode: currencyCode || 'USD',
        productKeysMap,
        user,
        stripeId: session.id,
      });
      if (createOrderResult.isErr()) {
        console.trace(createOrderResult.error);
        return Result.fail(new UseCaseErrors.DomainValidation(createOrderResult.error.message));
      }

      cart.reset();
      const order = createOrderResult.value;
      const addOrderResult = user.addOrder(order._id);

      if (addOrderResult.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(addOrderResult.error.message));
      }

      await this.orderCommandsRepo.save(order);
      await this.userCommandsRepo.save(user);

      return Result.ok(session.url);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
