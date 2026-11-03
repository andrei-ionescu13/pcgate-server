import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { UseCase } from '../../../../useCase';
import { UserQueriesRepoI } from '../../../user/repo/user/queries';
import { ReviewQueriesRepoI } from '../../repo/queries';
import { ReviewDto, UserReviewDto } from '../../reviewMapper';
import { SearchUserReviewsRequestDto } from './searchUserReviewsRequestDto';

const LIMIT = 12;

type Response = Result<
  { count: number; reviews: UserReviewDto[] },
  UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound
>;

export class SearchUserReviewsUseCase implements UseCase<SearchUserReviewsRequestDto, Response> {
  constructor(
    private userQueriesRepo: UserQueriesRepoI,
    private reviewQueriesRepo: ReviewQueriesRepoI,
  ) {}

  execute = async (request: SearchUserReviewsRequestDto): Promise<Response> => {
    const { userId, ...query } = request;
    query.limit = query.limit || LIMIT;

    try {
      const user = await this.userQueriesRepo.getUser(userId);
      if (!user) {
        return Result.fail(new UseCaseErrors.NotFound('User not found'));
      }

      const result = await this.reviewQueriesRepo.searchUserReviews(userId, query);
      return Result.ok(result);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
