import { UserCommandsRepo } from '../../../user/repo/user/commands';
import { UserQueriesRepo } from '../../../user/repo/user/queries';
import { Mongo } from '../../../../mongo';
import { NodemailerEmailService } from '../../../../services/emailService';
import { TokenCommandsRepo } from '../../repo/token/commands';
import { RegisterUseCase } from './registerUseCase';
import { RegisterController } from './registerController';
import { CloudinaryUploader } from '../../../../cloudinaryUploader';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const userQueriesRepo = new UserQueriesRepo(Mongo.getCollection('users'));
const tokenCommandsRepo = new TokenCommandsRepo(Mongo.getCollection('tokens'));
const emailService = new NodemailerEmailService();
const cloudinaryUploader = new CloudinaryUploader();

const registerUseCase = new RegisterUseCase(
  userCommandsRepo,
  userQueriesRepo,
  tokenCommandsRepo,
  emailService,
  cloudinaryUploader,
);
export const registerController = new RegisterController(registerUseCase);
