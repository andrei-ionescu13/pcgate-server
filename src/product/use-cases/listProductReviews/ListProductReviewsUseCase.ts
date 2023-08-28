import { AppError } from '../../../AppError';
import { Either, left, Result, right } from '../../../Result';
import { UseCase } from '../../../use-case';
import { ProductRepo } from '../../ProductRepo';
import { ListProductReviewsRequestDto } from './ListProductReviewsRequestDto';

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class ListProductReviewsUseCase implements UseCase<ListProductReviewsRequestDto, Response> {
  constructor(private productRepo: ProductRepo) {}

  execute = async (request: ListProductReviewsRequestDto): Promise<Response> => {
    const { userId, productSlug } = request;

    try {
      let reviews = await this.productRepo.listProductReviews(productSlug);

      if (userId) {
        reviews = reviews.map((review) => ({
          ...review,
          hasDelete: review.user.equals(userId),
        }));
      }

      return right(Result.ok<any>(reviews));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
