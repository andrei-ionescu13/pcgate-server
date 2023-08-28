import { PromoCodeModel } from '../../../promo-code/model';
import { PromocodeRepo } from '../../../promo-code/PromocodeRepo';
import { CartService } from '../../../services/cartService';
import { UserModel } from '../../model';
import { UserRepo } from '../../UserRepo';
import { ApplyPromoCodeController } from './ApplyPromoCodeController';
import { ApplyPromoCodeUseCase } from './ApplyPromoCodeUseCase';

const userRepo = new UserRepo(UserModel);
const promocodeRepo = new PromocodeRepo(PromoCodeModel);

const cartService = new CartService();

const applyPromoCodeUseCase = new ApplyPromoCodeUseCase(userRepo, promocodeRepo, cartService);
export const applyPromoCodeController = new ApplyPromoCodeController(applyPromoCodeUseCase);
