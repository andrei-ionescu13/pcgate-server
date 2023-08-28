import { UserModel } from '../../model';
import { UserRepo } from '../../UserRepo';
import { SearchUserLibraryController } from './SearchUserLibraryController';
import { SearchUserLibraryUseCase } from './SearchUserLibraryUseCase';

const userRepo = new UserRepo(UserModel);
const searchUserLibraryUseCase = new SearchUserLibraryUseCase(userRepo);
export const searchUserLibraryController = new SearchUserLibraryController(
  searchUserLibraryUseCase,
);
