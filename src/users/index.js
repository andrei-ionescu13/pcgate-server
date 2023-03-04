import { UserDb } from './db.js';
import { UserModel } from './model.js';
export { userController } from './controller.js';
export { default as userRoutes } from './routes.js';
export { userServices } from './services.js';

export const userDb = new UserDb(UserModel)
