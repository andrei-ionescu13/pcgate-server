import crypto from 'crypto';
import { GetPasswordResetTokenRequestDto } from './getPasswordResetTokenRequestDto';
import { Result } from '../../../../result';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { UseCase } from '../../../../use-case';
import { EmailService } from '../../../../services/emailService';
import { TokenCommandsRepoI } from '../../repo/token/commands';
import { TokenQueriesRepoI } from '../../repo/token/queries';
import { UserQueriesRepoI } from '../../../user/repo/user/queries';
import { CLIENT_URL } from '../../../../constants';
import { Token } from '../../domain/token';

type Response = Result<undefined, UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound>;

export class GetPasswordResetTokenUseCase
  implements UseCase<GetPasswordResetTokenRequestDto, Response>
{
  constructor(
    private userQueriesRepo: UserQueriesRepoI,
    private tokenCommandsRepo: TokenCommandsRepoI,
    private tokenQueriesRepo: TokenQueriesRepoI,
    private emailService: EmailService,
  ) {}

  execute = async (request: GetPasswordResetTokenRequestDto): Promise<Response> => {
    const { email } = request;

    try {
      const user = await this.userQueriesRepo.getByEmail(email);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const previousToken = await this.tokenQueriesRepo.findByTypeAndUser(
        'password-reset-token',
        user._id,
      );
      if (previousToken) {
        await this.tokenCommandsRepo.deleteToken(previousToken._id);
      }

      const resetToken = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date();

      expiresAt.setDate(expiresAt.getDate() + 7);

      const tokenOrError = Token.create({
        user: user._id,
        value: resetToken,
        expiresAt,
        type: 'password-reset-token',
      });
      if (tokenOrError.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(tokenOrError.error.message));
      }

      const token = tokenOrError.value;
      await this.tokenCommandsRepo.save(token);

      const link = `${CLIENT_URL}/password-reset?token=${resetToken}&userId=${user._id}`;
      await this.emailService.sendEmail(user.email, 'Reset', link);

      return Result.ok();
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
