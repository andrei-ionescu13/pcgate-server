import { NodemailerEmailService } from '../../../services/emailService';
import { UserModel, TokenModel } from '../../model';
import { TokenRepo } from '../../TokenRepo';
import { UserRepo } from '../../UserRepo';
import { RegisterController } from './RegisterController';
import { RegisterUseCase } from './RegisterUseCase';

const userRepo = new UserRepo(UserModel);
const tokenRepo = new TokenRepo(TokenModel);

const emailService = new NodemailerEmailService();

const registerUseCase = new RegisterUseCase(userRepo, tokenRepo, emailService);
export const registerController = new RegisterController(registerUseCase);
