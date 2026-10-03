import { UseCaseErrors } from '../../../../AppError';
import { Result } from '../../../../Result';
import { ProductService } from '../../../../services/productService';
import { UseCase } from '../../../../use-case';
import { UseCaseError } from '../../../../UseCaseError';
import { UserCommandsRepoI } from '../../../../user/repo/user/commands';
import { UserRepo } from '../../../../user/UserRepo';
import { ProductRepo } from '../../../product/ProductRepo';
import { ProductCommandsRepoI } from '../../../product/repo/commands';
import { ReviewCommandsRepoI } from '../../repo/commands';
import { ReviewQueriesRepoI } from '../../repo/queries';
import { ReviewRepo } from '../../ReviewRepo';
import { DeleteReviewRequestDto } from './deleteReviewRequestDto';

export namespace DeleteReviewErrors {
  export class UserIdMismatched extends UseCaseError {
    constructor() {
      super('Review not found');
    }
  }
}

type Response = Result<undefined, UseCaseErrors.UnexpectedError>;

export class DeleteReviewUseCase implements UseCase<DeleteReviewRequestDto, Response> {
  constructor(
    private reviewCommandsRepo: ReviewCommandsRepoI,
    private reviewQueriesRepo: ReviewQueriesRepoI,
    private productCommandsRepo: ProductCommandsRepoI,
    private userCommandsRepo: UserCommandsRepoI,
    private productService: ProductService,
  ) {}

  execute = async (request: DeleteReviewRequestDto): Promise<Response> => {
    const { id, userId } = request;

    try {
      const review = await this.reviewQueriesRepo.getReview(id);
      if (!review) {
        return Result.fail(new UseCaseErrors.NotFound('Review not found'));
      }

      if (!review.user.equals(userId)) {
        return Result.fail(new DeleteReviewErrors.UserIdMismatched());
      }

      const product = await this.productCommandsRepo.getProduct(review.product);
      if (!product) {
        return Result.fail(new UseCaseErrors.NotFound('Product not found'));
      }

      const reviews = await this.reviewCommandsRepo.listReviewsByProduct(product._id);
      const ratingOrError = this.productService.calculateRating(reviews);
      if (ratingOrError.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(ratingOrError.error.message));
      }

      const rating = ratingOrError.value;
      product.updateRating(rating);

      const removeReviewResult = product.removeReview(review._id);
      if (removeReviewResult.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(removeReviewResult.error.message));
      }

      await Promise.all([
        this.userCommandsRepo.deleteReview(userId, review._id),
        this.reviewCommandsRepo.deleteReview(review._id),
        this.productCommandsRepo.save(product),
      ]);
      return Result.ok();
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
