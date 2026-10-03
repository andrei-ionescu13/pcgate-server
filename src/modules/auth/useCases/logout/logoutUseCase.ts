import { UseCaseErrors } from '../../../../AppError';
import { Result } from '../../../../Result';
import { UseCase } from '../../../../use-case';

type Response = Result<undefined, UseCaseErrors.UnexpectedError>;

export class LogoutUseCase implements UseCase<undefined, Response> {
  constructor() {}

  execute = async (): Promise<Response> => {
    return Result.ok();
  };
}
