import { userDb } from '../..';
import { AppError } from '../../../AppError';
import { ExchangeRatesRepoI } from '../../../exchange_rates/ExchangeRatesRepo';
import { ProductRepo } from '../../../product/ProductRepo';
import { Either, Result, left, right } from '../../../Result';
import { CartService } from '../../../services/cartService';
import { UseCase } from '../../../use-case';
import { UserRepo } from '../../UserRepo';
import { GetUserCartRequestDto } from './GetUserCartRequestDto';

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class GetUserCartUseCase implements UseCase<GetUserCartRequestDto, Response> {
  constructor(
    private userRepo: UserRepo,
    private productRepo: ProductRepo,
    private exchangeRatesRepo: ExchangeRatesRepoI,
    private cartService: CartService,
  ) {}

  execute = async (request: GetUserCartRequestDto): Promise<Response> => {
    const { userId, currency } = request;

    try {
      const user = await this.userRepo.getUser(userId);
      const userFound = !!user;

      if (!userFound) {
        return left(new AppError.NotFound('User not found'));
      }

      const exchangeRates = await this.exchangeRatesRepo.listAll();

      let cart = user.cart;
      cart = await this.cartService.updateCartProducts(cart);
      console.log(36);
      console.log(JSON.stringify(cart, null, 2));
      cart = this.cartService.calculateCart(cart);

      await userDb.updateUser(userId, { cart });

      cart = await this.cartService.convertCartPrices(cart, exchangeRates, currency);
      return right(Result.ok<any>(cart));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
