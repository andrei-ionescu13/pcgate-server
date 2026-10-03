import { UseCase } from '../../../use-case';
import { UserRepo } from '../../../auth/UserRepo';
import { RevealKeyRequestDto } from './revealKeyRequestDto';
import { Result } from '../../../Result';
import { UseCaseErrors } from '../../../AppError';
import { KeyCommandsRepoI } from '../../repo/commands';
import { KeyStatus } from '../../domain/keyStatus';

type Response = Result<string, UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound>;

export class RevealKeyUseCase implements UseCase<RevealKeyRequestDto, Response> {
  constructor(private userRepo: UserRepo, private keyCommandsRepo: KeyCommandsRepoI) {}

  execute = async (request: RevealKeyRequestDto): Promise<Response> => {
    const { userId, keyId } = request;

    try {
      const user = await this.userRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const order = await this.userRepo.getUserOrderByKey(user._id, keyId);
      if (!order) {
        return Result.fail(new UseCaseErrors.NotFound('Order not found'));
      }

      const key = await this.keyCommandsRepo.getKey(keyId);
      if (!key) {
        return Result.fail(new UseCaseErrors.NotFound('Key not found'));
      }

      const statusOrError = KeyStatus.create('revealed');
      if (statusOrError.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(statusOrError.error.message));
      }

      const status = statusOrError.value;
      key.updateStatus(status);
      await this.keyCommandsRepo.save(key);

      return Result.ok(key.value.value);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
