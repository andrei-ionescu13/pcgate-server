import { Mongo } from '../../../../mongo';
import { CloudinaryUploader } from '../../../../cloudinaryUploader';
import { UserCommandsRepo } from '../../repo/user/commands';
import { ChangeUserAvatarController } from './changeUserAvatarController';
import { ChangeUserAvatarUseCase } from './changeUserAvatarUseCase';

const userCommandsRepo = new UserCommandsRepo(Mongo.getCollection('users'));
const cloudinaryUploader = new CloudinaryUploader();
const changeUserAvatarUseCase = new ChangeUserAvatarUseCase(userCommandsRepo, cloudinaryUploader);
export const changeUserAvatarController = new ChangeUserAvatarController(changeUserAvatarUseCase);
