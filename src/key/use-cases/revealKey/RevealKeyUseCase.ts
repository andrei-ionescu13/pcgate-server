import { AppError } from '../../../AppError';
import { KeyRepo } from '../../KeyRepo';
import { Either, Result, left, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { UserRepo } from '../../../auth/UserRepo';
import { RevealKeyRequestDto } from './RevealKeyRequestDto';

type Response = Either<AppError.UnexpectedError | AppError.NotFound, Result<any>>;

export class RevealKeyUseCase implements UseCase<RevealKeyRequestDto, Response> {
  constructor(private userRepo: UserRepo, private keyRepo: KeyRepo) {}

  execute = async (request: RevealKeyRequestDto): Promise<Response> => {
    const { userId, productId } = request;

    try {
      const user = await this.userRepo.getUser(userId);
      const userFound = !!user;

      if (!userFound) {
        return left(new AppError.NotFound('User not found'));
      }

      const order = await this.userRepo.getUserOrderByKey(user._id, productId);
      const orderFound = !!order;

      if (!orderFound) {
        return left(new AppError.NotFound('Order not found'));
      }

      const key = await this.keyRepo.getKey(productId);
      const keyFound = !!key;

      if (!keyFound) {
        return left(new AppError.NotFound('Key not found'));
      }

      await this.keyRepo.updateKey(productId, { status: 'revealed' });

      return right(Result.ok<any>(key.value));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
