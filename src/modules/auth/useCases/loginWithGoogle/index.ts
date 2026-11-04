import { UserCommandsRepo } from '../../../user/repo/user/commands';
import { Mongo } from '../../../../mongo';
import { AuthService } from '../../../../services/authService';
import { TokenCommandsRepo } from '../../repo/token/commands';
import { LoginWithGoogleController } from './loginWithGoogleController';
import { LoginWithGoogleUseCase } from './loginWithGoogleUseCase';
import { CloudinaryUploader } from '../../../../cloudinaryUploader';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const tokenCommandsRepo = new TokenCommandsRepo(Mongo.getCollection('tokens'));
const authService = new AuthService();
const cloudinaryUploader = new CloudinaryUploader();

const loginWithGoogleUseCase = new LoginWithGoogleUseCase(
  userCommandsRepo,
  tokenCommandsRepo,
  authService,
  cloudinaryUploader,
);
export const loginWithGoogleController = new LoginWithGoogleController(loginWithGoogleUseCase);
