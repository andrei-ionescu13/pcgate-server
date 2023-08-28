import { AppError } from '../../../AppError';
import { Either, Result, left, right } from '../../../Result';
import { CartService } from '../../../services/cartService';
import { UseCase } from '../../../use-case';
import { UserRepo } from '../../UserRepo';
import { RemovePromocodeRequestDto } from './RemovePromocodeRequestDto';

type Response = Either<AppError.UnexpectedError | AppError.NotFound, Result<any>>;

export class RemovePromocodeUseCase implements UseCase<RemovePromocodeRequestDto, Response> {
  constructor(private userRepo: UserRepo, private cartService: CartService) {}

  execute = async (request: RemovePromocodeRequestDto): Promise<Response> => {
    const { userId } = request;

    try {
      const user = await this.userRepo.getUser(userId);
      const found = !!user;

      if (!found) {
        return left(new AppError.NotFound('User not found'));
      }

      let cart = user.cart;

      cart.promoCodeUsed = null;
      cart = await this.cartService.updateCartProducts(cart);
      cart = this.cartService.calculateCart(cart);

      await this.userRepo.updateUser(userId, { cart });

      return right(Result.ok<any>(cart));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
