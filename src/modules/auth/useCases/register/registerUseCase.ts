import { RegisterRequestDto } from './registerRequestDto';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { UserCommandsRepoI } from '../../../user/repo/user/commands';
import { UserQueriesRepoI } from '../../../user/repo/user/queries';
import { TokenCommandsRepoI } from '../../repo/token/commands';
import { User } from '../../../user/domain/user';
import { UserEmail } from '../../../user/domain/userEmail';
import { UserStatus } from '../../../user/domain/userStatus';
import { Token } from '../../domain/token';
import { UseCaseError } from '../../../../useCaseError';
import { API_URL } from '../../../../constants';
import { Result } from '../../../../result';
import { EmailService } from '../../../../services/emailService';
import { UseCase } from '../../../../use-case';
import { AssetUploader } from '../../../../assetUploader';

export namespace RegisterErrors {
  export class EmailInUseError extends UseCaseError {
    constructor() {
      super('User with this email already exists');
    }
  }
}

type Response = Result<string, UseCaseErrors.UnexpectedError>;

export class RegisterUseCase implements UseCase<RegisterRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private userQueriesRepo: UserQueriesRepoI,
    private tokenCommandsRepo: TokenCommandsRepoI,
    private emailService: EmailService,
    private assetUploader: AssetUploader,
  ) {}

  execute = async (request: RegisterRequestDto): Promise<Response> => {
    const { password } = request;

    try {
      const existingUser = await this.userQueriesRepo.getByEmail(request.email);
      if (existingUser) {
        return Result.fail(new RegisterErrors.EmailInUseError());
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const activationToken = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      const emailOrError = UserEmail.create(request.email);
      if (emailOrError.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(emailOrError.error.message));
      }

      const avatarOrError = await this.assetUploader.upload(
        `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${new Date().getTime()}`,
        'avatars',
      );
      if (avatarOrError.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(avatarOrError.error.message));
      }

      const email = emailOrError.value;
      const avatar = avatarOrError.value;
      const status = UserStatus.reconstitute('inactive');
      const userOrError = User.create({
        email,
        passwordHash: hashedPassword,
        avatar,
        authProvider: 'credentials',
        status,
      });
      if (userOrError.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(userOrError.error.message));
      }

      const user = userOrError.value;
      await this.userCommandsRepo.save(user);

      const tokenOrError = Token.create({
        user: user._id,
        value: activationToken,
        expiresAt,
        type: 'activation-token',
      });
      if (tokenOrError.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(tokenOrError.error.message));
      }

      const token = tokenOrError.value;
      await this.tokenCommandsRepo.save(token);

      const link = `${API_URL}/auth/activate?token=${activationToken}&userId=${user._id}`;
      await this.emailService.sendEmail(user.email.value, 'Activate', link);

      return Result.ok(user._id);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
