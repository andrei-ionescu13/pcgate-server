import { AppError } from '../../../AppError';
import { UserRepo } from '../../../auth/UserRepo';
import { KeyRepo } from '../../../key/KeyRepo';
import { Either, Result, left, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { GetOrderByStripeIdRequestDto } from './GetOrderByStripeIdDto';

type Response = Either<AppError.UnexpectedError | AppError.NotFound, Result<any>>;

export class GetOrderByStripeIdUseCase implements UseCase<GetOrderByStripeIdRequestDto, Response> {
  constructor(private userRepo: UserRepo, private keyRepo: KeyRepo) {}

  execute = async (request: GetOrderByStripeIdRequestDto): Promise<Response> => {
    const { userId, stripeId } = request;
    console.log(userId, stripeId);
    try {
      const user = await this.userRepo.getUser(userId);
      const userFound = !!user;

      if (!userFound) {
        return left(new AppError.NotFound('User not found'));
      }

      const order = await this.userRepo.getUserOrderByStripeId(user._id, stripeId);

      const orderFound = !!order;

      if (!orderFound) {
        return left(new AppError.NotFound('Order not found'));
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

      return right(Result.ok<any>(order));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
