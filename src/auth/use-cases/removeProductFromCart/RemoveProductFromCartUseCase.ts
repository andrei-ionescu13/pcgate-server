import { AppError } from '../../../AppError';
import { NotFoundError } from '../../../errors';
import { ExchangeRatesRepoI } from '../../../exchange_rates/ExchangeRatesRepo';
import { ProductRepo } from '../../../product/ProductRepo';
import { Either, Result, left, right } from '../../../Result';
import { CartService } from '../../../services/cartService';
import { UseCase } from '../../../use-case';
import { UserRepo } from '../../UserRepo';
import { RemoveProductFromCartRequestDto } from './RemoveProductFromCartRequestDto';

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class RemoveProductFromCartUseCase
  implements UseCase<RemoveProductFromCartRequestDto, Response>
{
  constructor(
    private userRepo: UserRepo,
    private productRepo: ProductRepo,
    private exchangeRatesRepo: ExchangeRatesRepoI,
    private cartService: CartService,
  ) {}

  execute = async (request: RemoveProductFromCartRequestDto): Promise<Response> => {
    const { userId, itemId, currency } = request;

    try {
      const user = await this.userRepo.getUser(userId);
      const found = !!user;

      if (!found) {
        return left(new AppError.NotFound('User not found'));
      }

      let cart = user.cart;

      cart.items = cart.items.filter((item) => {
        return !item._id.equals(itemId);
      });
      cart = await this.cartService.updateCartProducts(cart);
      cart = this.cartService.calculateCart(cart, false);

      await this.userRepo.updateUser(userId, { cart });
      const exchangeRates = await this.exchangeRatesRepo.listAll();

      cart = this.cartService.convertCartPrices(cart, exchangeRates, currency);

      return right(Result.ok<any>(cart));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
