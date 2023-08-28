import { AppError } from '../../../AppError';
import { ACCESS_TOKEN_SECRET, REFRESH_TOKEN_SECRET } from '../../../constants';
import { Either, Result, left, right } from '../../../Result';
import { AuthService } from '../../../services/authService';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { TokenRepo } from '../../TokenRepo';
import { UserRepo } from '../../UserRepo';
import { GetNewAccesTokenRequestDto } from './GetNewAccesTokenRequestDto';

export namespace GetNewAccesTokenErrors {
  export class RefreshTokenRequiredError extends Result<UseCaseError> {
    constructor() {
      super(false, 'Refresh token required');
    }
  }

  export class InvalidRefreshTokenError extends Result<UseCaseError> {
    constructor() {
      super(false, 'Invalid refresh token');
    }
  }
}

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class GetNewAccesTokenUseCase implements UseCase<GetNewAccesTokenRequestDto, Response> {
  constructor(
    private userRepo: UserRepo,
    private tokenRepo: TokenRepo,
    private authService: AuthService,
  ) {}

  execute = async (request: GetNewAccesTokenRequestDto): Promise<Response> => {
    const { refreshToken } = request;

    try {
      if (!refreshToken) {
        return left(new GetNewAccesTokenErrors.RefreshTokenRequiredError());
      }

      const decoded = await this.authService.decodeRefreshToken(refreshToken);

      if (!decoded) {
        return left(new GetNewAccesTokenErrors.InvalidRefreshTokenError());
      }

      const { userId } = decoded;
      const refreshTokenDoc = await this.tokenRepo.findByTokenAndUser(refreshToken, userId);

      //@ts-ignore
      if (!refreshTokenDoc || refreshTokenDoc.expiresAt.getTime() < Date.now()) {
        return left(new GetNewAccesTokenErrors.InvalidRefreshTokenError());
      }

      const user = await this.userRepo.getUser(userId);
      console.log(user);
      const accessToken = this.authService.generateAccessToken(user);

      return right(Result.ok<any>(accessToken));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
