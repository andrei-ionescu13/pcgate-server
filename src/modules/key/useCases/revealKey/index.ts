import { KeyModel } from '../..';
import { UserModel } from '../../../auth/model';
import { UserRepo } from '../../../auth/UserRepo';
import { KeyCommandsRepo } from '../../repo/commands';
import { RevealKeyController } from './RevealKeyController';
import { RevealKeyUseCase } from './revealKeyUseCase';

const userRepo = new UserRepo(UserModel);
const keyCommandsRepo = new KeyCommandsRepo(KeyModel);
const revealKeyUseCase = new RevealKeyUseCase(userRepo, keyCommandsRepo);
export const revealKeyController = new RevealKeyController(revealKeyUseCase);
