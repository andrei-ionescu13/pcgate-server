import { UseCaseErrors } from '../../../../AppError';
import { UserCommandsRepoI } from '../../../../user/repo/user/commands';
import { TokenRepo } from '../../../../user/TokenRepo';
import { UserRepo } from '../../../../user/UserRepo';
import { Result } from '../../../../Result';
import { AuthService } from '../../../../services/authService';
import { UseCase } from '../../../../use-case';
import { UseCaseError } from '../../../../UseCaseError';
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

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        return Result.fail(new LoginErrors.WrongCredentialsError());
      }

      const refreshToken = this.authService.generateRefreshToken(user);
      const accessToken = this.authService.generateAccessToken(user);
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      const tokenOrError = Token.create({
        user: user.id,
        value: refreshToken,
        expiresAt,
        type: 'refresh-token',
      });
      if (tokenOrError.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(tokenOrError.error.message));
      }

      const token = tokenOrError.value;
      await this.tokenCommandsRepo.save(token);

      return Result.ok({ accessToken, refreshToken });
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
