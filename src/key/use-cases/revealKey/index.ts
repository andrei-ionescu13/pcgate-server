import { KeyModel } from '../..';
import { KeyRepo } from '../../KeyRepo';
import { UserModel } from '../../../auth/model';
import { UserRepo } from '../../../auth/UserRepo';
import { RevealKeyController } from './RevealKeyController';
import { RevealKeyUseCase } from './RevealKeyUseCase';

const userRepo = new UserRepo(UserModel);
const keyRepo = new KeyRepo(KeyModel);
const revealKeyUseCase = new RevealKeyUseCase(userRepo, keyRepo);
export const revealKeyController = new RevealKeyController(revealKeyUseCase);
