import { AppError } from '../../../AppError';
import { REFRESH_TOKEN_SECRET, ACCESS_TOKEN_SECRET } from '../../../constants';
import { Either, Result, left, right } from '../../../Result';
import { AuthService } from '../../../services/authService';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { TokenRepo } from '../../TokenRepo';
import { UserRepo } from '../../UserRepo';
import { LoginRequestDto } from './LoginRequestDto';
import bcrypt from 'bcrypt';

namespace LoginErrors {
  export class WrongCredentialsError extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'Wrong email or password' } as UseCaseError);
    }
  }
}

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class LoginUseCase implements UseCase<LoginRequestDto, Response> {
  constructor(
    private userRepo: UserRepo,
    private tokenRepo: TokenRepo,
    private authService: AuthService,
  ) {}

  execute = async (request: LoginRequestDto): Promise<Response> => {
    const { email, password } = request;

    try {
      const user = await this.userRepo.findByEmail(email);
      const found = !!user;

      if (!found) {
        return left(new LoginErrors.WrongCredentialsError());
      }

      const valid = await bcrypt.compare(password, user.password);

      if (!valid) {
        return left(new LoginErrors.WrongCredentialsError());
      }

      const refreshToken = this.authService.generateRefreshToken(user);
      const accessToken = this.authService.generateAccessToken(user);

      const expiresAt = new Date();

      expiresAt.setDate(expiresAt.getDate() + 7);

      await this.tokenRepo.create({
        user: user.id,
        token: refreshToken,
        expiresAt,
        type: 'refresh-token',
      });

      return right(Result.ok<any>({ accessToken, refreshToken }));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
