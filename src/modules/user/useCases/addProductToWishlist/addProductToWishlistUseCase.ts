import { UseCaseErrors } from '../../../../useCaseErrors';
import { ProductRepo } from '../../../product/ProductRepo';
import { ProductQueriesRepoI } from '../../../product/repo/queries';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UseCaseError } from '../../../../useCaseError';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { UserRepo } from '../../UserRepo';
import { AddProductToWishlistRequestDto } from './addProductToWishlistRequestDto';

type Response = Result<undefined, UseCaseErrors.NotFound | UseCaseErrors.UnexpectedError>;

export class AddProductToWishlistUseCase
  implements UseCase<AddProductToWishlistRequestDto, Response>
{
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private productQueriesRepo: ProductQueriesRepoI,
  ) {}

  execute = async (request: AddProductToWishlistRequestDto): Promise<Response> => {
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

      const addResult = user.addProductToWishlist(productId);
      if (addResult.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(addResult.error.message));
      }

      this.userCommandsRepo.save(user);
      return Result.ok();
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
