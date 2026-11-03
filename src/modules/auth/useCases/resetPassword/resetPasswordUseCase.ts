import bcrypt from 'bcrypt';
import { ResetPasswordRequestDto } from './resetPasswordRequestDto';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { UserCommandsRepoI } from '../../../user/repo/user/commands';
import { TokenCommandsRepoI } from '../../repo/token/commands';
import { TokenQueriesRepoI } from '../../repo/token/queries';
import { UseCaseError } from '../../../../useCaseError';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';

export namespace ResetPasswordErrors {
  export class InvalidTokenError extends UseCaseError {
    constructor() {
      super('Invalid or expired password reset token');
    }
  }
}

type Response = Result<undefined, UseCaseErrors.UnexpectedError>;

export class ResetPasswordUseCase implements UseCase<ResetPasswordRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private tokenCommandsRepo: TokenCommandsRepoI,
    private tokenQueriesRepo: TokenQueriesRepoI,
  ) {}

  execute = async (request: ResetPasswordRequestDto): Promise<Response> => {
    const { userId, token, password } = request;

    try {
      const passwordResetToken = await this.tokenQueriesRepo.findByTokenAndUser(token, userId);
      if (!passwordResetToken || passwordResetToken?.type !== 'password-reset-token') {
        return Result.fail(new ResetPasswordErrors.InvalidTokenError());
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await this.userCommandsRepo.getUser(userId);
      user.updatePasswordHash(passwordHash);

      await this.userCommandsRepo.save(user);
      await this.tokenCommandsRepo.deleteToken(passwordResetToken._id);

      return Result.ok();
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
