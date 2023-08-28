import { UserModel, TokenModel } from '../../model';
import { TokenRepo } from '../../TokenRepo';
import { UserRepo } from '../../UserRepo';
import { ActivateUserController } from './ActivateUserController';
import { ActivateUserUseCase } from './ActivateUserUseCase';

const userRepo = new UserRepo(UserModel);
const tokenRepo = new TokenRepo(TokenModel);
const activateUserUseCase = new ActivateUserUseCase(userRepo, tokenRepo);
export const activateUserController = new ActivateUserController(activateUserUseCase);
