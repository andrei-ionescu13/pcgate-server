import { UserCommandsRepo } from '../../../../user/repo/user/commands';
import { Mongo } from '../../../../mongo';
import { AuthService } from '../../../../services/authService';
import { TokenCommandsRepo } from '../../repo/token/commands';
import { LoginController } from './loginController';
import { LoginUseCase } from './loginUseCase';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const tokenCommandsRepo = new TokenCommandsRepo(Mongo.getCollection('token'));
const authService = new AuthService();
const loginUseCase = new LoginUseCase(userCommandsRepo, tokenCommandsRepo, authService);
export const loginController = new LoginController(loginUseCase);
