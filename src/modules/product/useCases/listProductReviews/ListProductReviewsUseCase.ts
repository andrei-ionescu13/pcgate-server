import { UseCaseErrors } from '../../../../useCaseErrors';
import { ReviewDto } from '../../../review/reviewMapper';
import { Result } from '../../../../result';
import { UseCase } from '../../../../use-case';
import { ProductRepo } from '../../ProductRepo';
import { ProductQueriesRepoI } from '../../repo/queries';
import { ListProductReviewsRequestDto } from './ListProductReviewsRequestDto';

type Response = Result<ReviewDto[], UseCaseErrors.UnexpectedError>;

export class ListProductReviewsUseCase implements UseCase<ListProductReviewsRequestDto, Response> {
  constructor(private productQueriesRepo: ProductQueriesRepoI) {}

  execute = async (request: ListProductReviewsRequestDto): Promise<Response> => {
    const { userId, productSlug } = request;

    try {
      let reviews = await this.productQueriesRepo.listProductReviews(productSlug);

      if (userId) {
        reviews = reviews.map((review) => ({
          ...review,
          hasDelete: review.user.equals(userId),
        }));
      }

      return Result.ok(reviews);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
