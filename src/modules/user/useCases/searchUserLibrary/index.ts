import { Mongo } from '../../../../mongo';
import { UserQueriesRepo } from '../../repo/user/queries';
import { SearchUserLibraryController } from './searchUserLibraryController';
import { SearchUserLibraryUseCase } from './searchUserLibraryUseCase';

const userQueriesRepo = new UserQueriesRepo(Mongo.getCollection('users'));
const searchUserLibraryUseCase = new SearchUserLibraryUseCase(userQueriesRepo);
export const searchUserLibraryController = new SearchUserLibraryController(
  searchUserLibraryUseCase,
);
