import { KeyModel } from "../../../key";
import { KeyRepo } from "../../../key/KeyRepo";
import { OrderModel } from "../../../orders/model";
import { OrderRepo } from "../../../orders/OrderRepo";
import { UserModel } from "../../model";
import { UserRepo } from "../../UserRepo";
import { WebhooksController } from "./webhooksController";
import { WebhooksUseCase } from "./webhooksUseCase";

const userRepo = new UserRepo(UserModel);
const orderRepo = new OrderRepo(OrderModel);
const keyRepo = new KeyRepo(KeyModel);

const webhooksUseCase = new WebhooksUseCase(userRepo, orderRepo, keyRepo);
export const webhooksController = new WebhooksController(webhooksUseCase);