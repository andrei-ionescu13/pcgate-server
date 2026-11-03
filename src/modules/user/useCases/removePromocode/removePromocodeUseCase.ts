import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { CartDto, CartMapper } from '../../cartMappper';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { ProductQueriesRepoI } from '../../../product/repo/queries';
import { RemovecouponRequestDto } from './removePromocodeRequestDto';

type Response = Result<any, UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound>;

export class RemovecouponUseCase implements UseCase<RemovecouponRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private productQueriesRepo: ProductQueriesRepoI,
  ) {}

  execute = async (request: RemovecouponRequestDto): Promise<Response> => {
    const { userId } = request;

    try {
      const user = await this.userCommandsRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      let cart = user.cart;
      const products = await this.productQueriesRepo.listProductsByIds(
        cart.items.map((item) => item.product),
      );
      cart.removeCoupon();

      await this.userCommandsRepo.save(user);
      return Result.ok(CartMapper.domainToDto(cart, products));
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
