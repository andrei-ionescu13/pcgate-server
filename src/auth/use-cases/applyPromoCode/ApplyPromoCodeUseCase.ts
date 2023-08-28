import { AppError } from '../../../AppError';
import { PromocodeRepo } from '../../../promo-code/PromocodeRepo';
import { Either, Result, left, right } from '../../../Result';
import { CartService } from '../../../services/cartService';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { UserRepo } from '../../UserRepo';
import { ApplyPromoCodeRequestDto } from './ApplyPromoCodeRequestDto';

const checkObjectIdIncludes = (arr, item) => {
  let included = false;

  for (let index = 0; index < arr.length; index++) {
    if (arr[index].equals(item)) {
      included = true;
      break;
    }
  }

  return included;
};

export namespace ApplyPromoCodeErrors {
  export class PromoCodeAlreadyApplied extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'A promocode is already applied' } as UseCaseError);
    }
  }

  export class PromoCodeExpired extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'Promo code expired' } as UseCaseError);
    }
  }

  export class PromoCodeAlreadyUsed extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'Promocode already used' } as UseCaseError);
    }
  }
}

type Response = Either<AppError.UnexpectedError | AppError.NotFound, Result<any>>;

export class ApplyPromoCodeUseCase implements UseCase<ApplyPromoCodeRequestDto, Response> {
  constructor(
    private userRepo: UserRepo,
    private promocodeRepo: PromocodeRepo,
    private cartService: CartService,
  ) {}

  execute = async (request: ApplyPromoCodeRequestDto): Promise<Response> => {
    const { userId, code } = request;

    try {
      let user = await this.userRepo.getUserFull(userId);
      const userFound = !!user;

      if (!userFound) {
        return left(new AppError.NotFound('User not found'));
      }

      let cart = user.cart;

      const promoCode = await this.promocodeRepo.getPromoCodeByCode(code);
      const promoCodeFound = !!promoCode;

      if (!promoCodeFound) {
        return left(new AppError.NotFound('Promocode not found'));
      }

      if (cart.promoCodeUsed) {
        return left(new ApplyPromoCodeErrors.PromoCodeAlreadyApplied());
      }

      if (promoCode.endDate && new Date(promoCode.endDate).getTime() <= Date.now()) {
        return left(new ApplyPromoCodeErrors.PromoCodeExpired());
      }

      let isUsed = false;
      for (let index = 0; index < user.promoCodesUsed.length; index++) {
        if (user.promoCodesUsed[index].equals(promoCode._id)) {
          isUsed = true;
          break;
        }
      }

      if (isUsed) {
        return left(new ApplyPromoCodeErrors.PromoCodeAlreadyUsed());
      }

      let userHasPromocode = false;
      if (promoCode.userSelection === 'selected') {
        for (let index = 0; index < user.promoCodes.length; index++) {
          if (user.promoCodes[index]._id.equals(promoCode._id)) {
            userHasPromocode = true;
            break;
          }
        }
      }

      if (!userHasPromocode) {
        return left(new AppError.NotFound('Promocode not found'));
      }

      let productHasPromocode = false;
      if (promoCode.productSelection === 'selected') {
        for (let index = 0; index < cart.items.length; index++) {
          if (checkObjectIdIncludes(promoCode.products, cart.items[index].productId)) {
            productHasPromocode = true;
            break;
          }
        }
      }

      if (!userHasPromocode) {
        return left(new AppError.NotFound('Promo code not appliable'));
      }

      cart.promoCodeUsed = promoCode;
      cart = await this.cartService.updateCartProducts(cart);
      cart = this.cartService.calculateCart(cart);
      user = await this.userRepo.updateUser(userId, { cart });
      user = await this.userRepo.getUser(userId);

      return right(Result.ok<any>(this.cartService.calculateCart(user.cart)));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
