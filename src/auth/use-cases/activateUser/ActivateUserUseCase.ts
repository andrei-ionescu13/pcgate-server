import { AppError } from '../../../AppError';
import { CLIENT_URL } from '../../../constants';
import { Either, Result, left, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { TokenRepo } from '../../TokenRepo';
import { UserRepo } from '../../UserRepo';
import { ActivateUserRequestDto } from './ActivateUserRequestDto';

export namespace ActivateUserErrors {
  export class InvalidTokenError extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'Invalid or expired activation token' } as UseCaseError);
    }
  }
}

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class ActivateUserUseCase implements UseCase<ActivateUserRequestDto, Response> {
  constructor(private userRepo: UserRepo, private tokenRepo: TokenRepo) {}

  execute = async (request: ActivateUserRequestDto): Promise<Response> => {
    const { userId, token } = request;

    try {
      const activationToken = await this.tokenRepo.findByTokenAndUser(token, userId);
      const found = !!activationToken;

      if (!found) {
        return left(new ActivateUserErrors.InvalidTokenError());
      }

      await this.userRepo.updateUser(userId, { status: 'active' });
      await this.tokenRepo.deleteToken(activationToken._id);

      return right(Result.ok());
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
