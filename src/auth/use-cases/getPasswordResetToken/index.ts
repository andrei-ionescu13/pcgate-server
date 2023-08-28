import { NodemailerEmailService } from '../../../services/emailService';
import { TokenModel, UserModel } from '../../model';
import { TokenRepo } from '../../TokenRepo';
import { UserRepo } from '../../UserRepo';
import { GetPasswordResetTokenController } from './GetPasswordResetTokenController';
import { GetPasswordResetTokenUseCase } from './GetPasswordResetTokenUseCase';

const userRepo = new UserRepo(UserModel);
const tokenRepo = new TokenRepo(TokenModel);

const emailService = new NodemailerEmailService();

const getPasswordResetTokenUseCase = new GetPasswordResetTokenUseCase(
  userRepo,
  tokenRepo,
  emailService,
);
export const getPasswordResetTokenController = new GetPasswordResetTokenController(
  getPasswordResetTokenUseCase,
);
