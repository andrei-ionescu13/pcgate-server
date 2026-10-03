import { UserCommandsRepo } from '../../../../user/repo/user/commands';
import { Mongo } from '../../../../mongo';
import { TokenCommandsRepo } from '../../repo/token/commands';
import { TokenQueriesRepo } from '../../repo/token/queries';
import { ResetPasswordController } from './ResetPasswordController';
import { ResetPasswordUseCase } from './resetPasswordUseCase';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const tokenCommandsRepo = new TokenCommandsRepo(Mongo.getCollection('tokens'));
const tokenQueriesRepo = new TokenQueriesRepo(Mongo.getCollection('tokens'));
const resetPasswordUseCase = new ResetPasswordUseCase(
  userCommandsRepo,
  tokenCommandsRepo,
  tokenQueriesRepo,
);
export const resetPasswordController = new ResetPasswordController(resetPasswordUseCase);
