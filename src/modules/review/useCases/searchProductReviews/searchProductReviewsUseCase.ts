import { Result } from '../../../../result';
import { UseCase } from '../../../../useCase';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { ProductQueriesRepoI } from '../../../product/repo/queries';
import { UserQueriesRepoI } from '../../../user/repo/user/queries';
import { ReviewQueriesRepoI } from '../../repo/queries';
import { ProductReviewDto, ReviewDto } from '../../reviewMapper';
import { SearchProductReviewsRequestDto } from './searchProductReviewsController';

const LIMIT = 12;

type Response = Result<
  { count: number; reviews: ProductReviewDto[] },
  UseCaseErrors.UnexpectedError | UseCaseErrors.NotFound
>;

export class SearchProductReviewsUseCase
  implements UseCase<SearchProductReviewsRequestDto, Response>
{
  constructor(
    private productQueriesRepo: ProductQueriesRepoI,
    private reviewQueriesRepo: ReviewQueriesRepoI,
  ) {}

  execute = async (request: SearchProductReviewsRequestDto): Promise<Response> => {
    const { productId, ...query } = request;
    query.limit = query.limit || LIMIT;

    try {
      const product = await this.productQueriesRepo.getProduct(productId);
      if (!product) {
        return Result.fail(new UseCaseErrors.NotFound('Product not found'));
      }

      const result = await this.reviewQueriesRepo.searchProductReviews(product._id, query);

      return Result.ok(result);
    } catch (error) {
      console.trace(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
