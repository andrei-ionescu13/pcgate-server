import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UserQueriesRepoI } from '../../repo/user/queries';
import { UserDto } from '../../userMapper';
import { UserRepo } from '../../UserRepo';
import { GetUserRequestDto } from './getUserRequestDto';

type Response = Result<UserDto, UseCaseErrors.UnexpectedError>;

export class GetUserUseCase implements UseCase<GetUserRequestDto, Response> {
  constructor(private userQueriesRepo: UserQueriesRepoI) {}

  execute = async (request: GetUserRequestDto): Promise<Response> => {
    const { userId } = request;

    try {
      const user = await this.userQueriesRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      return Result.ok(user);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
