import { AppError } from '../../../AppError';
import { ProductRepo } from '../../../product/ProductRepo';
import { Either, Result, left, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { UserRepo } from '../../UserRepo';
import { RemoveProductFromWishlistRequestDto } from './RemoveProductFromWishlistRequestDto';

type Response = Either<AppError.UnexpectedError, Result<any>>;

export namespace RemoveProductFromWishlistErrors {
  export class UserNotFound extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'User not found' } as UseCaseError);
    }
  }

  export class ProductNotFound extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'Product not found' } as UseCaseError);
    }
  }

  export class ProductNotWishlisted extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'Product is not in wishlist' } as UseCaseError);
    }
  }
}

export class RemoveProductFromWishlistUseCase
  implements UseCase<RemoveProductFromWishlistRequestDto, Response>
{
  constructor(private userRepo: UserRepo, private productRepo: ProductRepo) {}

  execute = async (request: RemoveProductFromWishlistRequestDto): Promise<Response> => {
    const { userId, productId } = request;

    try {
      const user = await this.userRepo.getUser(userId);
      const userFound = !!user;

      if (!userFound) {
        return left(new RemoveProductFromWishlistErrors.UserNotFound());
      }

      const product = await this.productRepo.getProduct(productId);
      const productFound = !!product;

      if (!productFound) {
        return left(new RemoveProductFromWishlistErrors.ProductNotFound());
      }

      let wishlisted = false;

      for (let index = 0; index < user.wishlist.length; index++) {
        if (user.wishlist[index].equals(productId)) {
          wishlisted = true;
          break;
        }
      }

      if (!wishlisted) {
        return left(new RemoveProductFromWishlistErrors.ProductNotWishlisted());
      }

      await this.userRepo.removeProductFromWishlist(userId, productId);

      return right(Result.ok());
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
