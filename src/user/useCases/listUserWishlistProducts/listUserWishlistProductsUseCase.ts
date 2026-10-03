import { userDb } from '../..';
import { UseCaseErrors } from '../../../AppError';
import { NotFoundError } from '../../../errors';
import { Product } from '../../../modules/product/domain/product';
import { ProductDto } from '../../../modules/product/productMapper';
import { Result } from '../../../Result';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { UserQueriesRepoI } from '../../repo/user/queries';
import { ListUserWishlistProductsRequestDto } from './listUserWishlistProductsRequestDto';

type Response = Result<ProductDto[], UseCaseErrors.UnexpectedError>;

export class ListUserWishlistProductsUseCase
  implements UseCase<ListUserWishlistProductsRequestDto, Response>
{
  constructor(private userRepoQeuries: UserQueriesRepoI) {}

  execute = async (request: ListUserWishlistProductsRequestDto): Promise<Response> => {
    const { userId } = request;

    try {
      const user = await this.userRepoQeuries.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const wishlist = await this.userRepoQeuries.listWishlistProducts(userId);
      return Result.ok(wishlist);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
