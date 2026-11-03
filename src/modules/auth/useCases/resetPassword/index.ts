import { UserCommandsRepo } from '../../../user/repo/user/commands';
import { Mongo } from '../../../../mongo';
import { TokenCommandsRepo } from '../../repo/token/commands';
import { TokenQueriesRepo } from '../../repo/token/queries';
import { ResetPasswordUseCase } from './resetPasswordUseCase';
import { ResetPasswordController } from './resetPasswordController';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const tokenCommandsRepo = new TokenCommandsRepo(Mongo.getCollection('tokens'));
const tokenQueriesRepo = new TokenQueriesRepo(Mongo.getCollection('tokens'));
const resetPasswordUseCase = new ResetPasswordUseCase(
  userCommandsRepo,
  tokenCommandsRepo,
  tokenQueriesRepo,
);
export const resetPasswordController = new ResetPasswordController(resetPasswordUseCase);
