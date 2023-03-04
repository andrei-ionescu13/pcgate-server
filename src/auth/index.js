import { UserDb } from './userDb.js';
import { TokenDb } from './tokenDb.js';
import { UserModel, TokenModel } from './model.js';
export { default as authRoutes } from './routes.js';

export const userDb = new UserDb(UserModel);
export const tokenDb = new TokenDb(TokenModel);
