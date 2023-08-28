import { AppError } from '../../../AppError';
import { Either, Result, left, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { UserRepo } from '../../UserRepo';
import { SearchUserPromoCodesRequestDto } from './SearchUserPromoCodesRequestDto';

export namespace SearchUserPromoCodes {
  export class NotFoundError extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'User not found' } as UseCaseError);
    }
  }
}

const LIMIT = 12;

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class SearchUserPromoCodesUseCase
  implements UseCase<SearchUserPromoCodesRequestDto, Response>
{
  constructor(private userRepo: UserRepo) {}

  execute = async (request: SearchUserPromoCodesRequestDto): Promise<Response> => {
    const { userId, ...query } = request;
    query.limit &&= LIMIT;

    try {
      const user = await this.userRepo.getUser(userId);
      const found = !!user;

      if (!found) {
        return left(new SearchUserPromoCodes.NotFoundError());
      }

      const promoCodes = await this.userRepo.getUserPromoCodes(userId, query);

      return right(Result.ok(promoCodes));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
