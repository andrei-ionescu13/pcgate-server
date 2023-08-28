import { AppError } from '../../../AppError';
import { API_URL } from '../../../constants';
import { Either, Result, left, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { RegisterRequestDto } from './RegisterRequestDto';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { UserRepo } from '../../UserRepo';
import { TokenRepo } from '../../TokenRepo';
import { UseCaseError } from '../../../UseCaseError';
import { EmailService } from '../../../services/emailService';

export namespace RegisterErrors {
  export class EmailInUseError extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'User with this email already exists' } as UseCaseError);
    }
  }
}

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class RegisterUseCase implements UseCase<RegisterRequestDto, Response> {
  constructor(
    private userRepo: UserRepo,
    private tokenRepo: TokenRepo,
    private emailService: EmailService,
  ) {}

  execute = async (request: RegisterRequestDto): Promise<Response> => {
    const { email, password } = request;

    try {
      let user = await this.userRepo.findByEmail(email);
      const found = !!user;

      if (found) {
        return left(new RegisterErrors.EmailInUseError());
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const activationToken = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date();

      expiresAt.setDate(expiresAt.getDate() + 7);

      user = await this.userRepo.create({
        email,
        password: hashedPassword,
        avatar: `https://avatars.dicebear.com/api/bottts/${crypto
          .randomBytes(8)
          .toString('hex')}.svg`,
      });

      await this.tokenRepo.create({
        user: user._id,
        token: activationToken,
        expiresAt,
        type: 'activation-token',
      });

      const link = `${API_URL}/auth/activate?token=${activationToken}&userId=${user._id}`;
      await this.emailService.sendEmail(user.email, 'Activate', link);

      return right(Result.ok());
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
