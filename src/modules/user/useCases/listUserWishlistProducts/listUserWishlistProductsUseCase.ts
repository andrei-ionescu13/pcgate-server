import { UseCaseErrors } from '../../../../useCaseErrors';
import { ProductDto } from '../../../product/productMapper';
import { Result } from '../../../../result';
import { UseCase } from '../../../../useCase';
import { UseCaseError } from '../../../../useCaseError';
import { UserQueriesRepoI } from '../../repo/user/queries';
import { ListUserWishlistProductsRequestDto } from './listUserWishlistProductsController';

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
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
