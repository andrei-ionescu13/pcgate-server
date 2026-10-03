import { UserModel } from '../../../../user/model';
import { UserRepo } from '../../../../user/UserRepo';
import { KeyModel } from '../../../../key';
import { KeyRepo } from '../../../../key/KeyRepo';
import { GetOrderByStripeIdController } from './GetOrderByStripeIdController';
import { GetOrderByStripeIdUseCase } from './GetOrderByStripeIdUseCase';

const userRepo = new UserRepo(UserModel);
const keyRepo = new KeyRepo(KeyModel);
const getUserOrderByStripeIdUseCase = new GetOrderByStripeIdUseCase(userRepo, keyRepo);
export const getUserOrderByStripeIdController = new GetOrderByStripeIdController(
  getUserOrderByStripeIdUseCase,
);
