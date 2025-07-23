import crypto from 'crypto';
import { AppError } from '../../../AppError';
import { CLIENT_URL } from '../../../constants';
import { Either, Result, left, right } from '../../../Result';
import { EmailService } from '../../../services/emailService';
import { UseCase } from '../../../use-case';
import { TokenRepo } from '../../TokenRepo';
import { UserRepo } from '../../UserRepo';
import { GetPasswordResetTokenRequestDto } from './GetPasswordResetTokenRequestDto';

type Response = Either<AppError.UnexpectedError | AppError.NotFound, Result<any>>;

export class GetPasswordResetTokenUseCase
  implements UseCase<GetPasswordResetTokenRequestDto, Response>
{
  constructor(
    private userRepo: UserRepo,
    private tokenRepo: TokenRepo,
    private emailService: EmailService,
  ) {}

  execute = async (request: GetPasswordResetTokenRequestDto): Promise<Response> => {
    const { email } = request;

    try {
      const user = await this.userRepo.findByEmail(email);
      const found = !!user;

      if (!found) {
        return left(new AppError.NotFound('User not found'));
      }

      const token = await this.tokenRepo.findByTypeAndUser('password-reset-token', user._id);

      if (token) await token.deleteOne();

      const resetToken = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date();

      expiresAt.setDate(expiresAt.getDate() + 7);

      await this.tokenRepo.create({
        user: user._id,
        token: resetToken,
        expiresAt,
        type: 'password-reset-token',
      });

      const link = `${CLIENT_URL}/password-reset?token=${resetToken}&userId=${user._id}`;
      await this.emailService.sendEmail(user.email, 'Reset', link);

      return right(Result.ok<any>());
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
