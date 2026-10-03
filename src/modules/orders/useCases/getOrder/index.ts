import { KeyModel } from '../../../../key';
import { KeyRepo } from '../../../../key/KeyRepo';
import { UserModel } from '../../../../user/model';
import { UserRepo } from '../../../../user/UserRepo';
import { GetOrderController } from './GetOrderController';
import { GetOrderUseCase } from './GetOrderUseCase';

const userRepo = new UserRepo(UserModel);
const keyRepo = new KeyRepo(KeyModel);
const getUserOrderUseCase = new GetOrderUseCase(userRepo, keyRepo);
export const getUserOrderController = new GetOrderController(getUserOrderUseCase);
