import { AppError } from '../../../AppError';
import { Either, Result, left, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { UserRepo } from '../../UserRepo';
import { SearchUserLibraryRequestDto } from './SearchUserLibraryRequestDto';

const LIMIT = 12;

export namespace SearchUserLibraryUseCaseErrors {
  export class UserNotFound extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'User not found' } as UseCaseError);
    }
  }
}

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class SearchUserLibraryUseCase implements UseCase<SearchUserLibraryRequestDto, Response> {
  constructor(private userRepo: UserRepo) {}

  execute = async (request: SearchUserLibraryRequestDto): Promise<Response> => {
    const { userId, ...query } = request;

    try {
      const user = await this.userRepo.getUser(userId);
      const found = !!user;

      if (!found) {
        return left(new SearchUserLibraryUseCaseErrors.UserNotFound());
      }

      const result = await this.userRepo.getLibrary(user._id, { ...query, limit: LIMIT });
      console.log(result);
      result.items = result.items.map((item) => {
        return {
          ...item,
          key: {
            _id: item.key._id,
            value: item.key.status === 'secret' ? null : item.key.value,
          },
        };
      });

      return right(Result.ok<any>(result));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
