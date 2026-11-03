import { RevealKeyRequestDto } from './revealKeyRequestDto';
import { KeyCommandsRepoI } from '../../repo/commands';
import { KeyStatus } from '../../domain/keyStatus';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { UserCommandsRepoI } from '../../../user/repo/user/commands';
import { UseCaseError } from '../../../../useCaseError';

export namespace RevealKeyErrors {
  export class UserHasNoKeyError extends UseCaseError {
    constructor() {
      super('User does not have key');
    }
  }
}

type Response = Result<string, UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound>;

export class RevealKeyUseCase implements UseCase<RevealKeyRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private keyCommandsRepo: KeyCommandsRepoI,
  ) {}

  execute = async (request: RevealKeyRequestDto): Promise<Response> => {
    const { userId, keyId } = request;

    try {
      const user = await this.userCommandsRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const hasKey = user.checkLibraryHasKey(keyId);
      if (!hasKey) {
        return Result.fail(new RevealKeyErrors.UserHasNoKeyError());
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
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
