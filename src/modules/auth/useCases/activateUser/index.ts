import { UserCommandsRepo } from '../../../../user/repo/user/commands';
import { Mongo } from '../../../../mongo';
import { TokenCommandsRepo } from '../../repo/token/commands';
import { TokenQueriesRepo } from '../../repo/token/queries';
import { ActivateUserController } from './activateUserController';
import { ActivateUserUseCase } from './activateUserUseCase';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const tokenCommandsRepo = new TokenCommandsRepo(Mongo.getCollection('tokens'));
const tokenQueriesRepo = new TokenQueriesRepo(Mongo.getCollection('tokens'));
const activateUserUseCase = new ActivateUserUseCase(
  userCommandsRepo,
  tokenCommandsRepo,
  tokenQueriesRepo,
);
export const activateUserController = new ActivateUserController(activateUserUseCase);
