import { AppError } from '../AppError';
import { UserRepo } from '../user/UserRepo';
import { STRIPE_SECRET_KEY, STRIPE_SIGNING_SECRET } from '../constants';
import { KeyRepo } from '../key/KeyRepo';
import { OrderRepo } from '../modules/orders/OrderRepo';
import { Either, left, Result, right } from '../Result';
import { UseCase } from '../use-case';
import { UseCaseError } from '../UseCaseError';
import { WebhooksRequestDto } from './webhooksRequestDto';
const stripe = require('stripe')(STRIPE_SECRET_KEY);

export namespace WebhooksErrors {
  export class OrderCompleted extends Result<UseCaseError> {
    constructor() {
      super(false, { message: `'Can't change an archived/canceled order` } as UseCaseError);
    }
  }
}

type Response = Either<UseCaseErrors.UnexpectedError | WebhooksErrors.OrderCompleted, Result<any>>;

export class WebhooksUseCase implements UseCase<WebhooksRequestDto, Response> {
  constructor(private userRepo: UserRepo, private orderRepo: OrderRepo, private keyRepo: KeyRepo) {}

  fulfillOrder = async (sessionId): Promise<Response> => {
    const order = await this.orderRepo.getOrderByStripeId(sessionId);

    if (!order) {
      return left(new UseCaseErrors.NotFound('Order not found'));
    }

    if (order.status !== 'open') {
      return left(new WebhooksErrors.OrderCompleted());
    }

    const user = await this.userRepo.getUser(order.customer);

    if (!user) {
      return left(new UseCaseErrors.NotFound('User not found'));
    }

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

    await this.orderRepo.updateOrder(order._id, {
      paymentStatus: 'paid',
      fulfillmentStatus: 'fulfilled',
      status: 'archived',
    });

    return right(Result.ok({ status: 'ok' }));
  };

  cancelOrder = async (sessionId): Promise<Response> => {
    const order = await this.orderRepo.getOrderByStripeId(sessionId);

    if (!order) {
      return left(new UseCaseErrors.NotFound('Order not found'));
    }

    if (order.status !== 'open') {
      return left(new WebhooksErrors.OrderCompleted());
    }

    const user = await this.userRepo.getUser(order.customer);

    if (!user) {
      return left(new UseCaseErrors.NotFound('User not found'));
    }

    const promises: any = [];

    order.lineItems.forEach((item) => {
      item.keys.forEach((key) => {
        promises.push(this.keyRepo.updateKey(key._id, { availability: 'available' }));
      });
    });

    await Promise.all(promises);
    await this.orderRepo.updateOrder(order._id, {
      paymentStatus: 'expired',
      fulfillmentStatus: 'unfulfilled',
      status: 'canceled',
    });

    return right(Result.ok({ status: 'ok' }));
  };

  execute = async (request: WebhooksRequestDto): Promise<Response> => {
    const endpointSecret = STRIPE_SIGNING_SECRET;

    let { body, event, signature } = request;
    console.log({ body, event, signature, endpointSecret });
    if (endpointSecret) {
      // Get the signature sent by Stripe
      try {
        event = stripe.webhooks.constructEvent(request.body, signature, endpointSecret);
      } catch (err) {
        console.log(`⚠️  Webhook signature verification failed.`, err.message);
      }
    }

    try {
      switch (event.type) {
        case 'checkout.session.completed': {
          const session = event.data.object;
          const checkoutSessionId = session.id;

          return this.fulfillOrder(checkoutSessionId);
        }

        case 'payment_intent.succeeded': {
          const session = event.data.object;
          const checkoutSessionId = session.id;
          return this.fulfillOrder(checkoutSessionId);
        }

        case 'checkout.session.expired': {
          const session = event.data.object;
          const checkoutSessionId = session.id;
          return this.cancelOrder(checkoutSessionId);
        }

        default:
          return right(Result.ok({ status: 'ok' }));
      }
    } catch (error) {
      console.log(error);
      return left(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
