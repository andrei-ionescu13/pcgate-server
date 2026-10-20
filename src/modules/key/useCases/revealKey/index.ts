import { Mongo } from '../../../../mongo';
import { UserCommandsRepo } from '../../../user/repo/user/commands';
import { KeyCommandsRepo } from '../../repo/commands';
import { RevealKeyController } from './revealKeyController';
import { RevealKeyUseCase } from './revealKeyUseCase';

const userRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const keyCommandsRepo = new KeyCommandsRepo(Mongo.getCollection('keys'));
const revealKeyUseCase = new RevealKeyUseCase(userRepo, keyCommandsRepo);
export const revealKeyController = new RevealKeyController(revealKeyUseCase);
