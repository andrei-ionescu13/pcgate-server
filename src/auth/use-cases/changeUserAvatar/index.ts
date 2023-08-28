import { UserModel } from '../../model';
import { UserRepo } from '../../UserRepo';
import { ChangeUserAvatarController } from './ChangeUserAvatarController';
import { ChangeUserAvatarUseCase } from './ChangeUserAvatarUseCase';

const userRepo = new UserRepo(UserModel);
const changeUserAvatarUseCase = new ChangeUserAvatarUseCase(userRepo);
export const changeUserAvatarController = new ChangeUserAvatarController(changeUserAvatarUseCase);
