import { UserModel } from '../../model';
import { UserRepo } from '../../UserRepo';
import { GetUserController } from './GetUserController';
import { GetUserUseCase } from './GetUserUseCase';

const userRepo = new UserRepo(UserModel);
const getUserUseCase = new GetUserUseCase(userRepo);
export const getUserController = new GetUserController(getUserUseCase);
