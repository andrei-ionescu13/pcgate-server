import { userDb } from '../..';
import { AppError } from '../../../AppError';
import { NotFoundError } from '../../../errors';
import { Either, Result, left, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { UserRepo } from '../../UserRepo';
import { ListUserWishlistProductsRequestDto } from './ListUserWishlistProductsRequestDto';

export namespace ListUserWishlistProductsErrors {
  export class NotFoundError extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'User not found' } as UseCaseError);
    }
  }
}

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class ListUserWishlistProductsUseCase
  implements UseCase<ListUserWishlistProductsRequestDto, Response>
{
  constructor(private userRepo: UserRepo) {}

  execute = async (request: ListUserWishlistProductsRequestDto): Promise<Response> => {
    const { userId } = request;

    try {
      const user = await this.userRepo.getUser(userId);
      const found = !!user;

      if (!found) {
        return left(new ListUserWishlistProductsErrors.NotFoundError());
      }

      const wishlist = await userDb.getWishlist(userId);

      return right(Result.ok<any>(wishlist));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
