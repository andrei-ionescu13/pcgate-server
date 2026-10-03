import { userDb } from '../..';
import { UseCaseErrors } from '../../../AppError';
import { ExchangeRatesQueriesRepoI } from '../../../modules/exchangeRates/repo/queries';
import { Result } from '../../../Result';
import { CartService } from '../../../services/cartService';
import { UseCase } from '../../../use-case';
import { UserCommandsRepoI } from '../../repo/user/commands';
import { UserRepo } from '../../UserRepo';
import { GetUserCartRequestDto } from './getUserCartRequestDto';

type Response = Result<any, UseCaseErrors.UnexpectedError>;

export class GetUserCartUseCase implements UseCase<GetUserCartRequestDto, Response> {
  constructor(
    private userCommandsRepo: UserCommandsRepoI,
    private exchangeRatesRepo: ExchangeRatesQueriesRepoI,
    private cartService: CartService,
  ) {}

  execute = async (request: GetUserCartRequestDto): Promise<Response> => {
    const { userId, currency } = request;

    try {
      const user = await this.userCommandsRepo.getUser(userId);
      const userFound = !!user;

      if (!userFound) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const exchangeRates = await this.exchangeRatesRepo.listAll();

      let cart = user.cart;
      cart = await this.cartService.updateCartProducts(cart);
      cart = this.cartService.calculateCart(cart);

      //check if anything saved to know if user should be saved or not
      await this.userCommandsRepo.save(user);

      cart = await this.cartService.convertCartPrices(cart, exchangeRates, currency);
      return Result.ok(cart);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
