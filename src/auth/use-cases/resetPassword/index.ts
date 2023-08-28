import { UserModel, TokenModel } from '../../model';
import { TokenRepo } from '../../TokenRepo';
import { UserRepo } from '../../UserRepo';
import { ResetPasswordController } from './ResetPasswordController';
import { ResetPasswordUseCase } from './ResetPasswordUseCase';

const userRepo = new UserRepo(UserModel);
const tokenRepo = new TokenRepo(TokenModel);
const resetPasswordUseCase = new ResetPasswordUseCase(userRepo, tokenRepo);
export const resetPasswordController = new ResetPasswordController(resetPasswordUseCase);
