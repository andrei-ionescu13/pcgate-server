import { UseCaseErrors } from '../../../../useCaseErrors';
import { UserCommandsRepoI } from '../../../user/repo/user/commands';
import { Result } from '../../../../result';
import { AuthService } from '../../../../services/authService';
import { UseCase } from '../../../../use-case';
import { UseCaseError } from '../../../../useCaseError';
import { TokenQueriesRepoI } from '../../repo/token/queries';
import { GetNewAccesTokenRequestDto } from './getNewAccesTokenRequestDto';

export namespace GetNewAccesTokenErrors {
  export class RefreshTokenRequiredError extends UseCaseError {
    constructor() {
      super('Refresh token required');
    }
  }

  export class InvalidRefreshTokenError extends UseCaseError {
    constructor() {
      super('Invalid refresh token');
    }
  }
}

type Response = Result<{ accessToken: string }, UseCaseErrors.UnexpectedError>;

export class GetNewAccesTokenUseCase implements UseCase<GetNewAccesTokenRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private tokenQueriesRepo: TokenQueriesRepoI,
    private authService: AuthService,
  ) {}

  execute = async (request: GetNewAccesTokenRequestDto): Promise<Response> => {
    const { refreshToken } = request;

    try {
      if (!refreshToken) {
        return Result.fail(new GetNewAccesTokenErrors.RefreshTokenRequiredError());
      }

      const decoded = await this.authService.decodeRefreshToken(refreshToken);

      if (!decoded) {
        return Result.fail(new GetNewAccesTokenErrors.InvalidRefreshTokenError());
      }

      const { userId } = decoded;
      const refreshTokenDoc = await this.tokenQueriesRepo.findByTokenAndUser(refreshToken, userId);

      if (!refreshTokenDoc || refreshTokenDoc.expiresAt.getTime() < Date.now()) {
        return Result.fail(new GetNewAccesTokenErrors.InvalidRefreshTokenError());
      }

      const user = await this.userCommandsRepo.getUser(userId);

      const dto = {
        _id: user._id,
        avatar: user.avatar,
        email: user.email.value,
      };
      const accessToken = this.authService.generateAccessToken(dto);

      return Result.ok({ accessToken });
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
