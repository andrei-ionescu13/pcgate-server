import { UseCaseErrors } from '../../../../useCaseErrors';
import { UserCommandsRepoI } from '../../../user/repo/user/commands';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UseCaseError } from '../../../../useCaseError';
import { TokenCommandsRepoI } from '../../repo/token/commands';
import { TokenQueriesRepoI } from '../../repo/token/queries';
import { ActivateUserRequestDto } from './activateUserRequestDto';

export namespace ActivateUserErrors {
  export class InvalidTokenError extends UseCaseError {
    constructor() {
      super('Invalid or expired activation token');
    }
  }
}

type Response = Result<undefined, UseCaseErrors.DomainValidation | UseCaseErrors.UnexpectedError>;

export class ActivateUserUseCase implements UseCase<ActivateUserRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private tokenCommandsRepo: TokenCommandsRepoI,
    private tokenQueriesRepo: TokenQueriesRepoI,
  ) {}

  execute = async (request: ActivateUserRequestDto): Promise<Response> => {
    const { userId, token } = request;

    try {
      const activationToken = await this.tokenQueriesRepo.findByTokenAndUser(token, userId);
      if (!activationToken) {
        return Result.fail(new ActivateUserErrors.InvalidTokenError());
      }

      const user = await this.userCommandsRepo.getUser(userId);
      const activationResult = user.activate();

      if (activationResult.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(activationResult.error.message));
      }

      await this.userCommandsRepo.save(user);
      await this.tokenCommandsRepo.deleteToken(activationToken._id);

      return Result.ok();
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
