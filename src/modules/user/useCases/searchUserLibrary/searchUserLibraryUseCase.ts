import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UseCaseError } from '../../../../useCaseError';
import { UserQueriesRepoI } from '../../repo/user/queries';
import { UserRepo } from '../../UserRepo';
import { SearchUserLibraryRequestDto } from './searchUserLibraryRequestDto';

const LIMIT = 12;

type Response = Result<any, UseCaseErrors.NotFound | UseCaseErrors.UnexpectedError>;

export class SearchUserLibraryUseCase implements UseCase<SearchUserLibraryRequestDto, Response> {
  constructor(private userQueriesRepo: UserQueriesRepoI) {}

  execute = async (request: SearchUserLibraryRequestDto): Promise<Response> => {
    const { userId, ...query } = request;

    try {
      const user = await this.userQueriesRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const result = await this.userQueriesRepo.searchLibrary(user._id, { ...query, limit: LIMIT });
      const items = result.items.map((item) => {
        return {
          ...item,
          key: {
            _id: item.key._id,
            value: item.key.status === 'secret' ? null : item.key.value,
          },
        };
      });

      return Result.ok({ items, count: result.count });
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
