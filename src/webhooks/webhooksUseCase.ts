import { UseCaseErrors } from '../useCaseErrors';
import { STRIPE_SECRET_KEY, STRIPE_SIGNING_SECRET } from '../constants';
import { UseCase } from '../use-case';
import { WebhooksRequestDto } from './webhooksRequestDto';
import { OrderCommandsRepoI } from '../modules/orders/repo/commands';
import { UserCommandsRepoI } from '../modules/user/repo/user/commands';
import { KeyCommandsRepoI } from '../modules/key/repo/commands';
import { LibraryItem } from '../modules/user/domain/libraryItem';
import { Result } from '../result';
import { UseCaseError } from '../useCaseError';
const stripe = require('stripe')(STRIPE_SECRET_KEY);

export namespace WebhooksErrors {
  export class OrderCompleted extends UseCaseError {
    constructor() {
      super(`Can't change an archived/canceled order`);
    }
  }

  export class WebhookSignature extends UseCaseError {
    constructor(message: string) {
      super(message);
    }
  }
}

type Response = Result<any, UseCaseErrors.UnexpectedError | WebhooksErrors.OrderCompleted>;

export class WebhooksUseCase implements UseCase<WebhooksRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private orderCommandsRepo: OrderCommandsRepoI,
    private keyCommandsRepo: KeyCommandsRepoI,
  ) {}

  fulfillOrder = async (sessionId: string): Promise<Response> => {
    const order = await this.orderCommandsRepo.getOrderByStripeId(sessionId);
    if (!order) {
      return Result.fail(new UseCaseErrors.NotFound('Order not found'));
    }

    if (order.status.value !== 'open') {
      return Result.fail(new WebhooksErrors.OrderCompleted());
    }

    const user = await this.userCommandsRepo.getUser(order.customer);
    if (!user) {
      return Result.fail(new UseCaseErrors.NotFound('User not found'));
    }

    const libraryItemsResult = Result.combine(
      order.lineItems
        .map((item) =>
          item.keys.map((key) => {
            return LibraryItem.create({
              product: item.product,
              key,
            });
          }),
        )
        .flat(),
    );

    if (libraryItemsResult.isErr()) {
      return Result.fail(new UseCaseErrors.DomainValidation(libraryItemsResult.error.message));
    }

    const libraryItems = libraryItemsResult.value;
    libraryItems.forEach((item) => user.addLibraryItem(item));

    const completionResult = order.complete();
    if (completionResult.isErr()) {
      return Result.fail(new UseCaseErrors.DomainValidation(completionResult.error.message));
    }

    await Promise.all([this.userCommandsRepo.save(user), this.orderCommandsRepo.save(order)]);
    return Result.ok(order._id);
  };

  cancelOrder = async (sessionId: string): Promise<Response> => {
    const order = await this.orderCommandsRepo.getOrderByStripeId(sessionId);
    if (!order) {
      return Result.fail(new UseCaseErrors.NotFound('Order not found'));
    }

    if (order.status.value !== 'open') {
      return Result.fail(new WebhooksErrors.OrderCompleted());
    }

    const user = await this.userCommandsRepo.getUser(order.customer);
    if (!user) {
      return Result.fail(new UseCaseErrors.NotFound('User not found'));
    }

    const keyIds = order.lineItems.map((item) => item.keys).flat();
    const keys = await this.keyCommandsRepo.listKeys(keyIds);

    keys.forEach((key) => key.setToAvalable());

    const cancelationResult = order.cancel();
    if (cancelationResult.isErr()) {
      return Result.fail(new UseCaseErrors.DomainValidation(cancelationResult.error.message));
    }

    await Promise.all([
      this.keyCommandsRepo.saveMultiple(keys),
      this.orderCommandsRepo.save(order),
    ]);

    return Result.ok(order._id);
  };

  execute = async (request: WebhooksRequestDto): Promise<Response> => {
    let { event, signature } = request;

    if (STRIPE_SIGNING_SECRET) {
      // Get the signature sent by Stripe
      try {
        event = stripe.webhooks.constructEvent(request.body, signature, STRIPE_SIGNING_SECRET);
      } catch (err) {
        console.log(err.message);
        return Result.fail(new WebhooksErrors.WebhookSignature(err.message));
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
          return Result.ok('event not implemented');
      }
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
