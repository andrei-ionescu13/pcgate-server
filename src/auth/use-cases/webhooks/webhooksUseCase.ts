import { AppError } from "../../../AppError";
import { STRIPE_SECRET_KEY, STRIPE_SIGNING_SECRET } from "../../../constants";
import { KeyRepo } from "../../../key/KeyRepo";
import { OrderRepo } from "../../../orders/OrderRepo";
import { Either, left, Result, right } from "../../../Result";
import { UseCase } from "../../../use-case";
import { UseCaseError } from "../../../UseCaseError";
import { UserRepo } from "../../UserRepo";
import { WebhooksRequestDto } from "./webhooksRequestDto";
const stripe = require('stripe')(STRIPE_SECRET_KEY);

export namespace WebhooksErrors {
  export class OrderCompleted extends Result<UseCaseError> {
    constructor() {
      super(false, { message: `'Can't change an archived/canceled order` } as UseCaseError);
    }
  }
}


type Response = Either<AppError.UnexpectedError | WebhooksErrors.OrderCompleted, Result<any>>;

export class WebhooksUseCase implements UseCase<WebhooksRequestDto, Response> {
  constructor(
    private userRepo: UserRepo,
    private orderRepo: OrderRepo,
    private keyRepo: KeyRepo,
  ) { }

  fulfillOrder = async (sessionId): Promise<Response> => {
    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['line_items'],
    });


    if (checkoutSession.payment_status !== 'unpaid') {
      const order = await this.orderRepo.getOrderByStripeId(sessionId)

      if (!order) {
        return left(new AppError.NotFound('Order not found'));
      }

      if (order.status !== 'open') {
        return left(new WebhooksErrors.OrderCompleted)
      }

      const user = await this.userRepo.getUser(order.customer)

      if (!user) {
        return left(new AppError.NotFound('User not found'));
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
        status: 'archived'
      })
    }

    return right(Result.ok({ status: 'ok' }))
  }

  cancelOrder = async (sessionId): Promise<Response> => {
    const order = await this.orderRepo.getOrderByStripeId(sessionId)

    if (!order) {
      return left(new AppError.NotFound('Order not found'));
    }

    if (order.status !== 'open') {
      return left(new WebhooksErrors.OrderCompleted)
    }

    const user = await this.userRepo.getUser(order.customer)

    if (!user) {
      return left(new AppError.NotFound('User not found'));
    }

    const promises: any = [];

    order.lineItems.forEach((item) => {
      item.keys.forEach(key => {
        promises.push(this.keyRepo.updateKey(key._id, { availability: 'available' }))
      });
    });


    await Promise.all(promises)
    await this.orderRepo.updateOrder(order._id, {
      paymentStatus: 'expired',
      fulfillmentStatus: 'unfulfilled',
      status: 'canceled'
    })

    return right(Result.ok({ status: 'ok' }))
  }

  execute = async (request: WebhooksRequestDto): Promise<Response> => {
    const { sig, body } = request;
    let event;

    try {
      event = stripe.webhooks.constructEvent(body, sig, STRIPE_SIGNING_SECRET);

      if (
        event.type === 'checkout.session.completed'
        || event.type === 'checkout.session.async_payment_succeeded'
      ) {
        return this.fulfillOrder(event.data.object.id);
      }

      if (event.type === 'checkout.session.async_payment_failed') {
        return this.cancelOrder(event.data.object.id)
      }

      return right(Result.ok({ status: 'ok' }))
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  }
} 