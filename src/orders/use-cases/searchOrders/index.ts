import { UserModel } from '../../../auth/model';
import { UserRepo } from '../../../auth/UserRepo';
import { SearchUserOrdersController } from './SearchUserOrdersController';
import { SearchUserOrdersUseCase } from './SearchUserOrdersUseCase';

const userRepo = new UserRepo(UserModel);
const searchOrdersUseCase = new SearchUserOrdersUseCase(userRepo);
export const searchOrdersController = new SearchUserOrdersController(searchOrdersUseCase);
