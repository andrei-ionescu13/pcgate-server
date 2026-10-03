import { UserModel } from '../user/model';
import { UserRepo } from '../user/UserRepo';
import { KeyModel } from '../key';
import { KeyRepo } from '../key/KeyRepo';
import { OrderModel } from '../modules/orders/model';
import { OrderRepo } from '../modules/orders/OrderRepo';
import { WebhooksController } from './webhooksController';
import { WebhooksUseCase } from './webhooksUseCase';

const userRepo = new UserRepo(UserModel);
const orderRepo = new OrderRepo(OrderModel);
const keyRepo = new KeyRepo(KeyModel);

const webhooksUseCase = new WebhooksUseCase(userRepo, orderRepo, keyRepo);
export const webhooksController = new WebhooksController(webhooksUseCase);
