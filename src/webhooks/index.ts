import { KeyCommandsRepo } from '../modules/key/repo/commands';
import { OrderCommandsRepo } from '../modules/orders/repo/commands';
import { UserCommandsRepo } from '../modules/user/repo/user/commands';
import { Mongo } from '../mongo';
import { WebhooksController } from './webhooksController';
import { WebhooksUseCase } from './webhooksUseCase';

const userRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const orderRepo = new OrderCommandsRepo(Mongo.getCollection('orders'));
const keyRepo = new KeyCommandsRepo(Mongo.getCollection('keys'));

const webhooksUseCase = new WebhooksUseCase(userRepo, orderRepo, keyRepo);
export const webhooksController = new WebhooksController(webhooksUseCase);
