import { Mongo } from '../../../../mongo';
import { UserCommandsRepo } from '../../repo/user/commands';
import { ChangeUserAvatarController } from './changeUserAvatarController';
import { ChangeUserAvatarUseCase } from './changeUserAvatarUseCase';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const changeUserAvatarUseCase = new ChangeUserAvatarUseCase(userCommandsRepo);
export const changeUserAvatarController = new ChangeUserAvatarController(changeUserAvatarUseCase);
