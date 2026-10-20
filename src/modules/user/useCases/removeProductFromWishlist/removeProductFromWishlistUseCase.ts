import { UseCaseErrors } from '../../../../useCaseErrors';
import { ProductRepo } from '../../../product/ProductRepo';
import { ProductQueriesRepoI } from '../../../product/repo/queries';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UseCaseError } from '../../../../useCaseError';
import { UserCommandsRepo, UserCommandsRepoI } from '../../repo/user/commands';
import { UserRepo } from '../../UserRepo';
import { RemoveProductFromWishlistRequestDto } from './removeProductFromWishlistRequestDto';

export namespace RemoveProductFromWishlistErrors {
  export class ProductNotWishlisted extends UseCaseError {
    constructor() {
      super('Product is not in wishlist');
    }
  }
}

type Response = Result<undefined, UseCaseErrors.UnexpectedError>;

export class RemoveProductFromWishlistUseCase
  implements UseCase<RemoveProductFromWishlistRequestDto, Response>
{
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private productQueriesRepo: ProductQueriesRepoI,
  ) {}

  execute = async (request: RemoveProductFromWishlistRequestDto): Promise<Response> => {
    const { userId, productId } = request;

    try {
      const user = await this.userCommandsRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const product = await this.productQueriesRepo.getProduct(productId);
      if (!product) {
        return Result.fail(new UseCaseErrors.NotFound('Product not found'));
      }

      const removeResult = user.removeProductFromWishlist(product._id);
      if (removeResult.isErr) {
        return Result.fail(new RemoveProductFromWishlistErrors.ProductNotWishlisted());
      }

      await this.userCommandsRepo.save(user);
      return Result.ok();
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
