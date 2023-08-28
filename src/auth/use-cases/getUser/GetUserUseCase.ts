import { AppError } from '../../../AppError';
import { Either, Result, left, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { User } from '../../model';
import { UserRepo } from '../../UserRepo';
import { GetUserRequestDto } from './GetUserRequestDto';

export namespace GetUserErrors {
  export class NotFoundError extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'User not found' } as UseCaseError);
    }
  }
}

type Response = Either<AppError.UnexpectedError, Result<User>>;

export class GetUserUseCase implements UseCase<GetUserRequestDto, Response> {
  constructor(private userRepo: UserRepo) {}

  execute = async (request: GetUserRequestDto): Promise<Response> => {
    const { userId } = request;

    try {
      const user = await this.userRepo.getUser(userId);
      const found = !!user;

      if (!found) {
        return left(new GetUserErrors.NotFoundError());
      }

      return right(Result.ok<User>(user));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
