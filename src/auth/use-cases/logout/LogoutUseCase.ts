import { AppError } from '../../../AppError';
import { Either, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class LogoutUseCase implements UseCase<undefined, Response> {
  constructor() {}

  execute = async (): Promise<Response> => {
    return right(Result.ok());
  };
}
