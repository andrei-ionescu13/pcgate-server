import { AuthService } from '../../../services/authService';
import { UserModel, TokenModel } from '../../model';
import { TokenRepo } from '../../TokenRepo';
import { UserRepo } from '../../UserRepo';
import { GetNewAccesTokenController } from './GetNewAccesTokenController';
import { GetNewAccesTokenUseCase } from './GetNewAccesTokenUseCase';

const userRepo = new UserRepo(UserModel);
const tokenRepo = new TokenRepo(TokenModel);

const authService = new AuthService();

const getNewAccesTokenUseCase = new GetNewAccesTokenUseCase(userRepo, tokenRepo, authService);
export const getNewAccesTokenController = new GetNewAccesTokenController(getNewAccesTokenUseCase);
