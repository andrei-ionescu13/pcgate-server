import { Mongo } from '../../../../mongo';
import { UserQueriesRepo } from '../../../../user/repo/user/queries';
import { ReviewQueriesRepo } from '../../repo/queries';
import { SearchUserReviewsController } from './SearchUserReviewsController';
import { SearchUserReviewsUseCase } from './SearchUserReviewsUseCase';

const userQueriesRepo = new UserQueriesRepo(Mongo.getCollection('users'));
const reviewQueriesRepo = new ReviewQueriesRepo(Mongo.getCollection('reviews'));
const searchUserReviewsUseCase = new SearchUserReviewsUseCase(userQueriesRepo, reviewQueriesRepo);
export const searchUserReviewsController = new SearchUserReviewsController(
  searchUserReviewsUseCase,
);
