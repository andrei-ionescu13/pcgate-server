import { AppError } from '../../../AppError';
import { Either, Result, left, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { UserRepo } from '../../UserRepo';
import { ListUserWishlistProductsErrors } from '../listUserWishlistProducts/ListUserWishlistProductsUseCase';
import { SearchUserReviewsRequestDto } from './SearchUserReviewsRequestDto';

const LIMIT = 12;

export namespace SearchUserReviewsErrors {
  export class NotFoundError extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'User not found' } as UseCaseError);
    }
  }
}

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class SearchUserReviewsUseCase implements UseCase<SearchUserReviewsRequestDto, Response> {
  constructor(private userRepo: UserRepo) {}

  execute = async (request: SearchUserReviewsRequestDto): Promise<Response> => {
    const { userId, ...query } = request;
    query.limit = query.limit || LIMIT;

    try {
      const user = await this.userRepo.getUser(userId);
      const found = !!user;

      if (!found) {
        return left(new ListUserWishlistProductsErrors.NotFoundError());
      }

      const result = await this.userRepo.listUserReviews(userId, query);

      return right(Result.ok<any>(result));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
