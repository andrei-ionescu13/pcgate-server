import { UseCaseErrors } from '../../../AppError';
import { ExchangeRatesQueriesRepoI } from '../../../modules/exchangeRates/repo/queries';
import { ProductRepo } from '../../../modules/product/ProductRepo';
import { Result } from '../../../Result';
import { CartService } from '../../../services/cartService';
import { UseCase } from '../../../use-case';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { UserRepo } from '../../UserRepo';
import { RemoveProductFromCartRequestDto } from './removeProductFromCartRequestDto';

type Response = Result<any, UseCaseErrors.NotFound | UseCaseErrors.UnexpectedError>;

export class RemoveProductFromCartUseCase
  implements UseCase<RemoveProductFromCartRequestDto, Response>
{
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private exchangeRatesQueriesRepo: ExchangeRatesQueriesRepoI,
    private cartService: CartService,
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
      cart = await this.cartService.updateCartProducts(cart);
      cart = this.cartService.calculateCart(cart);

      await this.userCommandsRepo.save(user);
      const exchangeRates = await this.exchangeRatesQueriesRepo.listAll();
      cart = this.cartService.convertCartPrices(cart, exchangeRates, currency);
      return Result.ok(cart);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
