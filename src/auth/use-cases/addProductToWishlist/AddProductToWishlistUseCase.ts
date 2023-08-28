import { AppError } from '../../../AppError';
import { ProductRepo } from '../../../product/ProductRepo';
import { Either, Result, left, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { UserRepo } from '../../UserRepo';
import { AddProductToWishlistRequestDto } from './AddProductToWishlistRequestDto';

export namespace AddProductToWishlistErrors {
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

  export class ProductAlreadyWishlisted extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'Product already in wishlist' } as UseCaseError);
    }
  }
}

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class AddProductToWishlistUseCase
  implements UseCase<AddProductToWishlistRequestDto, Response>
{
  constructor(private userRepo: UserRepo, private productRepo: ProductRepo) {}

  execute = async (request: AddProductToWishlistRequestDto): Promise<Response> => {
    const { userId, productId } = request;

    try {
      const user = await this.userRepo.getUser(userId);
      const userFound = !!user;

      if (!userFound) {
        return left(new AddProductToWishlistErrors.UserNotFound());
      }

      const product = await this.productRepo.getProduct(productId);
      const productFound = !!product;

      if (!productFound) {
        return left(new AddProductToWishlistErrors.ProductNotFound());
      }

      let wishlisted = false;

      for (let index = 0; index < user.wishlist.length; index++) {
        if (user.wishlist[index].equals(productId)) {
          wishlisted = true;
          break;
        }
      }

      if (wishlisted) {
        return left(new AddProductToWishlistErrors.ProductAlreadyWishlisted());
      }

      await this.userRepo.addProductToWishlist(userId, productId);

      return right(Result.ok());
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
