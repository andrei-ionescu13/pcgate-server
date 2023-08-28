import { AppError } from '../../../AppError';
import { UserRepo } from '../../../auth/UserRepo';
import { ProductRepo } from '../../../product/ProductRepo';
import { Either, Result, left, right } from '../../../Result';
import { ProductService } from '../../../services/productService';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { ReviewRepo } from '../../ReviewRepo';
import { DeleteReviewRequestDto } from './DeleteReviewRequestDto';

export namespace DeleteReviewErrors {
  export class NotFoundError extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'Review not found' } as UseCaseError);
    }
  }

  export class UserIdMismatched extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'Review not found' } as UseCaseError);
    }
  }
}

type Response = Either<AppError.UnexpectedError, Result<any>>;

export class DeleteReviewUseCase implements UseCase<DeleteReviewRequestDto, Response> {
  constructor(
    private reviewRepo: ReviewRepo,
    private productRepo: ProductRepo,
    private userRepo: UserRepo,
    private productService: ProductService,
  ) {}

  execute = async (request: DeleteReviewRequestDto): Promise<Response> => {
    const { id, userId } = request;

    try {
      const review = await this.reviewRepo.getReview(id);
      const found = !!review;

      if (!found) {
        return left(new DeleteReviewErrors.NotFoundError());
      }

      if (!review.user.equals(userId)) {
        return left(new DeleteReviewErrors.UserIdMismatched());
      }

      await this.reviewRepo.deleteReview(review._id);
      await this.productRepo.deleteReview(review.product, review._id);
      await this.userRepo.deleteReview(userId, review._id);

      const product = await this.productRepo.getProduct(review.product);
      const rating = this.productService.calculateRating(product?.reviews);

      await this.productRepo.updateProduct(review.product, { rating });

      return right(Result.ok());
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
