import { AuthService } from '../../../services/authService';
import { TokenModel, UserModel } from '../../model';
import { TokenRepo } from '../../TokenRepo';
import { UserRepo } from '../../UserRepo';
import { LoginController } from './LoginController';
import { LoginUseCase } from './LoginUseCase';

const userRepo = new UserRepo(UserModel);
const tokenRepo = new TokenRepo(TokenModel);

const authService = new AuthService();

const loginUseCase = new LoginUseCase(userRepo, tokenRepo, authService);
export const loginController = new LoginController(loginUseCase);
