import { UserCommandsRepo } from '../../../../user/repo/user/commands';
import { Mongo } from '../../../../mongo';
import { AuthService } from '../../../../services/authService';
import { TokenQueriesRepo } from '../../repo/token/queries';
import { GetNewAccesTokenController } from './getNewAccesTokenController';
import { GetNewAccesTokenUseCase } from './getNewAccesTokenUseCase';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const tokenQueriesRepo = new TokenQueriesRepo(Mongo.getCollection('tokens'));
const authService = new AuthService();
const getNewAccesTokenUseCase = new GetNewAccesTokenUseCase(
  userCommandsRepo,
  tokenQueriesRepo,
  authService,
);
export const getNewAccesTokenController = new GetNewAccesTokenController(getNewAccesTokenUseCase);
