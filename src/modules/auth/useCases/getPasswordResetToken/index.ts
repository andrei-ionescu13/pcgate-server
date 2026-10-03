import { UserQueriesRepo } from '../../../../user/repo/user/queries';
import { Mongo } from '../../../../mongo';
import { NodemailerEmailService } from '../../../../services/emailService';
import { TokenCommandsRepo } from '../../repo/token/commands';
import { TokenQueriesRepo } from '../../repo/token/queries';
import { GetPasswordResetTokenController } from './getPasswordResetTokenController';
import { GetPasswordResetTokenUseCase } from './getPasswordResetTokenUseCase';

const userQueriesRepo = new UserQueriesRepo(Mongo.getCollection('users'));
const tokenCommandsRepo = new TokenCommandsRepo(Mongo.getCollection('tokens'));
const tokenQueriesRepo = new TokenQueriesRepo(Mongo.getCollection('tokens'));
const emailService = new NodemailerEmailService();
const getPasswordResetTokenUseCase = new GetPasswordResetTokenUseCase(
  userQueriesRepo,
  tokenCommandsRepo,
  tokenQueriesRepo,
  emailService,
);
export const getPasswordResetTokenController = new GetPasswordResetTokenController(
  getPasswordResetTokenUseCase,
);
