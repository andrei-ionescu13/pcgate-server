import { UseCaseErrors } from '../../../../useCaseErrors';
import { UserCommandsRepoI } from '../../../user/repo/user/commands';
import { Result } from '../../../../result';
import { AuthService } from '../../../../services/authService';
import { UseCase } from '../../../../use-case';
import { UseCaseError } from '../../../../useCaseError';
import { Token } from '../../domain/token';
import { TokenCommandsRepoI } from '../../repo/token/commands';
import { LoginRequestDto } from './loginRequestDto';
import bcrypt from 'bcrypt';

namespace LoginErrors {
  export class WrongCredentialsError extends UseCaseError {
    constructor() {
      super('Wrong email or password');
    }
  }

  export class UserNotActive extends UseCaseError {
    constructor() {
      super('User not active');
    }
  }
}

type Response = Result<
  { accessToken: string; refreshToken: string },
  UseCaseErrors.UnexpectedError
>;

export class LoginUseCase implements UseCase<LoginRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private tokenCommandsRepo: TokenCommandsRepoI,
    private authService: AuthService,
  ) {}

  execute = async (request: LoginRequestDto): Promise<Response> => {
    const { email, password } = request;
    try {
      const user = await this.userCommandsRepo.getByEmail(email);
      if (!user) {
        return Result.fail(new LoginErrors.WrongCredentialsError());
      }

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return Result.fail(new LoginErrors.WrongCredentialsError());
      }

      if (!user.isActive) {
        return Result.fail(new LoginErrors.UserNotActive());
      }

      const dto = {
        _id: user._id,
        avatar: user.avatar,
        email: user.email.value,
      };
      const refreshToken = this.authService.generateRefreshToken(dto);
      const accessToken = this.authService.generateAccessToken(dto);
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      const tokenOrError = Token.create({
        value: refreshToken,
        expiresAt,
        type: 'refresh-token',
        user: user._id,
      });
      if (tokenOrError.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(tokenOrError.error.message));
      }

      const token = tokenOrError.value;
      await this.tokenCommandsRepo.save(token);

      return Result.ok({ accessToken, refreshToken });
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
