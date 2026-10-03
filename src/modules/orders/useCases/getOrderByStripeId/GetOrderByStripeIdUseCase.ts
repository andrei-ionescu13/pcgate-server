import { UseCaseErrors } from '../../../../AppError';
import { UserRepo } from '../../../../user/UserRepo';
import { KeyRepo } from '../../../../key/KeyRepo';
import { Result } from '../../../../Result';
import { UseCase } from '../../../../use-case';
import { OrderDto } from '../../orderMapper';
import { GetOrderByStripeIdRequestDto } from './GetOrderByStripeIdDto';

type Response = Result<OrderDto, UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound>;

export class GetOrderByStripeIdUseCase implements UseCase<GetOrderByStripeIdRequestDto, Response> {
  constructor(private userRepo: UserRepo, private keyRepo: KeyRepo) {}

  execute = async (request: GetOrderByStripeIdRequestDto): Promise<Response> => {
    const { userId, stripeId } = request;

    try {
      const user = await this.userRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const order = await this.userRepo.getUserOrderByStripeId(user._id, stripeId);
      if (!order) {
        return Result.fail(new UseCaseErrors.NotFound('Order not found'));
      }

      for (let index = 0; index < order.lineItems.length; index++) {
        for (let index2 = 0; index2 < order.lineItems[index].keys.length; index2++) {
          const key = await this.keyRepo.getKey(order.lineItems[index].keys[index2]);

          if (!key) break;

          order.lineItems[index].keys[index2] = {
            _id: key._id,
            product: key.product,
            value: key.status === 'secret' ? null : key.value,
          };
        }
      }

      return Result.ok(order);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
