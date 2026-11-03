import { UseCaseErrors } from '../../../../useCaseErrors';
import { ExchangeRatesQueriesRepoI } from '../../../exchangeRates/repo/queries';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { RemoveProductFromCartRequestDto } from './removeProductFromCartRequestDto';
import { CartDto, CartMapper } from '../../cartMappper';
import { ProductQueriesRepoI } from '../../../product/repo/queries';

type Response = Result<CartDto, UseCaseErrors.NotFound | UseCaseErrors.UnexpectedError>;

export class RemoveProductFromCartUseCase
  implements UseCase<RemoveProductFromCartRequestDto, Response>
{
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private productQueriesRepo: ProductQueriesRepoI,
    private exchangeRatesQueriesRepo: ExchangeRatesQueriesRepoI,
  ) {}

  execute = async (request: RemoveProductFromCartRequestDto): Promise<Response> => {
    const { userId, itemId, currency } = request;

    try {
      const user = await this.userCommandsRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      let cart = user.cart;
      cart.removeItem(itemId);

      if (cart.items.length === 0) {
        cart.removeCoupon();
      }

      await this.userCommandsRepo.save(user);

      if (currency) {
        await this.userCommandsRepo.save(user);
        const exchangeRate = await this.exchangeRatesQueriesRepo.getExchangeRate(currency);
        cart.convertPrices(exchangeRate.value);
      }
      const productDtos = await this.productQueriesRepo.listProductsByIds(
        cart.items.map((item) => item.product),
      );

      return Result.ok(CartMapper.domainToDto(cart, productDtos));
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
