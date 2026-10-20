import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { CartService } from '../../../services/cartService';
import { UseCase } from '../../../../use-case';
import { CartDto } from '../../cartMappper';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { UserRepo } from '../../UserRepo';
import { RemovecouponRequestDto } from './RemovePromocodeRequestDto';

type Response = Result<any, UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound>;

export class RemovecouponUseCase implements UseCase<RemovecouponRequestDto, Response> {
  constructor(private userCommandsRepo: UserCommandsRepoI, private cartService: CartService) {}

  execute = async (request: RemovecouponRequestDto): Promise<Response> => {
    const { userId } = request;

    try {
      const user = await this.userCommandsRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      let cart = user.cart;
      cart.removeCoupon();
      cart = await this.cartService.updateCartProducts(cart);
      cart = this.cartService.calculateCart(cart);

      await this.userCommandsRepo.save(user);
      return Result.ok(cart);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
