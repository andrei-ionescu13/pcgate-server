import { UserModel } from '../../model';
import { UserRepo } from '../../UserRepo';
import { SearchUserReviewsController } from './SearchUserReviewsController';
import { SearchUserReviewsUseCase } from './SearchUserReviewsUseCase';

const userRepo = new UserRepo(UserModel);
const searchUserReviewsUseCase = new SearchUserReviewsUseCase(userRepo);
export const searchUserReviewsController = new SearchUserReviewsController(
  searchUserReviewsUseCase,
);
