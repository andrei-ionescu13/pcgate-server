import bcrypt from 'bcrypt';
import { AppError } from '../../../AppError';
import { Either, Result, left, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { TokenRepo } from '../../TokenRepo';
import { UserRepo } from '../../UserRepo';
import { ResetPasswordRequestDto } from './ResetPasswordRequestDto';

export namespace ResetPasswordErrors {
  export class InvalidTokenError extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'Invalid or expired password reset token' } as UseCaseError);
    }
  }
}

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class ResetPasswordUseCase implements UseCase<ResetPasswordRequestDto, Response> {
  constructor(private userRepo: UserRepo, private tokenRepo: TokenRepo) {}

  execute = async (request: ResetPasswordRequestDto): Promise<Response> => {
    const { userId, token, password } = request;

    try {
      const passwordResetToken = await this.tokenRepo.findByTokenAndUser(token, userId);
      const found = !!passwordResetToken;

      if (!found || passwordResetToken.type !== 'password-reset-token') {
        return left(new ResetPasswordErrors.InvalidTokenError());
      }

      const hash = await bcrypt.hash(password, 10);

      await this.userRepo.updateUser(userId, { password: hash });
      await this.tokenRepo.deleteToken(passwordResetToken._id);

      return right(Result.ok());
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
