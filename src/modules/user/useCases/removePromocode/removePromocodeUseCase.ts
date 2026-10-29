import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { CartDto } from '../../cartMappper';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { RemovecouponRequestDto } from './RemovePromocodeRequestDto';
import { ProductCommandsRepo } from '../../../product/repo/commands';

type Response = Result<any, UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound>;

export class RemovecouponUseCase implements UseCase<RemovecouponRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private productCommandsRepo: ProductCommandsRepo,
  ) {}

  execute = async (request: RemovecouponRequestDto): Promise<Response> => {
    const { userId } = request;

    try {
      const user = await this.userCommandsRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      let cart = user.cart;
      const products = await this.productCommandsRepo.listProductsByIds(
        cart.items.map((item) => item.product),
      );
      cart.removeCoupon(products);

      await this.userCommandsRepo.save(user);
      return Result.ok(cart);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
