import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { OrderDto } from '../../orderMapper';
import { GetOrderRequestDto } from './GetOrderRequestDto';
import { UserQueriesRepoI } from '../../../user/repo/user/queries';
import { KeyCommandsRepoI } from '../../../key/repo/commands';
import { OrderCommandsRepoI } from '../../repo/commands';
import { OrderQueriesRepoI } from '../../repo/queries';

type Response = Result<OrderDto, UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound>;

export class GetOrderUseCase implements UseCase<GetOrderRequestDto, Response> {
  constructor(
    private userQueriesRepo: UserQueriesRepoI,
    private orderQueriesRepo: OrderQueriesRepoI,
  ) {}

  execute = async (request: GetOrderRequestDto): Promise<Response> => {
    const { userId, orderId } = request;

    try {
      const user = await this.userQueriesRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const order = await this.orderQueriesRepo.getOrderByIdAndUser(orderId, user._id);
      if (!order) {
        return Result.fail(new UseCaseErrors.NotFound('Order not found'));
      }

      const lineItems = [];
      for (const item of order.lineItems) {
        const keys = item.keys.map((key) => ({
          ...key,
          value: key.status === 'secret' ? null : key.value,
        }));

        lineItems.push({
          ...item,
          keys,
        });
      }
      order.lineItems = lineItems;

      return Result.ok(order);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
