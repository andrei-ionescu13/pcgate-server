import { CartService } from '../../../services/cartService';
import { UserModel } from '../../model';
import { UserRepo } from '../../UserRepo';
import { RemovePromocodeController } from './RemovePromocodeController';
import { RemovePromocodeUseCase } from './RemovePromocodeUseCase';

const userRepo = new UserRepo(UserModel);

const cartService = new CartService();

const removePromocodeUseCase = new RemovePromocodeUseCase(userRepo, cartService);
export const removePromocodeController = new RemovePromocodeController(removePromocodeUseCase);
