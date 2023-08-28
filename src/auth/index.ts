import { UserRepo } from './UserRepo';
import { TokenRepo } from './TokenRepo';
import { UserModel, TokenModel } from './model';
export { default as authRoutes } from './routes';

export const userDb = new UserRepo(UserModel);
export const tokenDb = new TokenRepo(TokenModel);
