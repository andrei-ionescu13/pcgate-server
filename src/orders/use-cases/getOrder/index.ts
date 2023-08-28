import { KeyModel } from '../../../key';
import { KeyRepo } from '../../../key/KeyRepo';
import { UserModel } from '../../../auth/model';
import { UserRepo } from '../../../auth/UserRepo';
import { GetOrderController } from './GetOrderController';
import { GetOrderUseCase } from './GetOrderUseCase';

const userRepo = new UserRepo(UserModel);
const keyRepo = new KeyRepo(KeyModel);
const getUserOrderUseCase = new GetOrderUseCase(userRepo, keyRepo);
export const getUserOrderController = new GetOrderController(getUserOrderUseCase);
