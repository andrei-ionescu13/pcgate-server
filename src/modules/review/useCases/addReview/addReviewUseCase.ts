import { ProductRepo } from '../../../product/ProductRepo';
import { ReviewContent } from '../../domain/reviewContent';
import { ReviewRating } from '../../domain/reviewRating';
import { ReviewStatus } from '../../domain/reviewStatus';
import { CreateReviewProps, Review } from '../../domain/review';
import { ReviewCommandsRepo, ReviewCommandsRepoI } from '../../repo/commands';
import { ReviewQueriesRepoI } from '../../repo/queries';
import { UserQueriesRepoI } from '../../../user/repo/user/queries';
import { ProductCommandsRepoI } from '../../../product/repo/commands';
import { Product } from '../../../product/domain/product';
import { UseCaseErrors } from '../../../../useCaseErrors';
import { Result } from '../../../../result';
import { ProductServiceI } from '../../../../services/productService';
import { UseCase } from '../../../../use-case';
import { UseCaseError } from '../../../../useCaseError';
import { AddReviewRequestDto } from './AddReviewRequestDto';

export namespace AddReviewErrors {
  export class ReviewExistsError extends UseCaseError {
    constructor() {
      super('Review already exists for this product');
    }
  }
}

type Response = Result<string, AddReviewErrors.ReviewExistsError | UseCaseErrors.UnexpectedError>;

export class AddReviewUseCase implements UseCase<AddReviewRequestDto, Response> {
  constructor(
    private reviewCommandsRepo: ReviewCommandsRepoI,
    private reviewQueriesRepo: ReviewQueriesRepoI,
    private productCommandsRepo: ProductCommandsRepoI,
    private userQueriesRepo: UserQueriesRepoI,
    private productService: ProductServiceI,
  ) {}

  applyGuard = async (
    userId: string,
    productId: string,
  ): Promise<Result<Product, UseCaseErrors.NotFound | AddReviewErrors.ReviewExistsError>> => {
    const user = await this.userQueriesRepo.getUser(userId);
    if (!user) {
      return Result.fail(new UseCaseErrors.NotFound('User not found'));
    }

    const product = await this.productCommandsRepo.getProduct(productId);
    if (!product) {
      return Result.fail(new UseCaseErrors.NotFound('Product not found'));
    }

    const reviewByUser = await this.reviewQueriesRepo.getReviewByProductAndUser(productId, userId);
    if (reviewByUser) {
      return Result.fail(new AddReviewErrors.ReviewExistsError());
    }

    return Result.ok(product);
  };

  execute = async (request: AddReviewRequestDto): Promise<Response> => {
    try {
      const guardResult = await this.applyGuard(request.userId, request.productId);
      if (guardResult.isErr()) {
        return Result.fail(guardResult.error);
      }

      const product = guardResult.value;
      const contentOrError = ReviewContent.create(request.content);
      const ratingOrError = ReviewRating.create(request.rating);
      const statusOrError = ReviewStatus.create('published');
      const combinedResult = Result.combine([contentOrError, ratingOrError, statusOrError]);
      if (combinedResult.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(combinedResult.error.message));
      }

      const props: CreateReviewProps = {
        content: contentOrError.value,
        product: request.productId,
        rating: ratingOrError.value,
        status: statusOrError.value,
        user: request.productId,
      };

      const reviewOrError = Review.create(props);
      if (reviewOrError.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(reviewOrError.error.message));
      }

      const review = reviewOrError.value;
      await this.reviewCommandsRepo.save(review);

      const addReviewResult = product.addReview(review._id);
      if (addReviewResult.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(addReviewResult.error.message));
      }

      const reviews = await this.reviewCommandsRepo.listReviewsByProduct(request.productId);
      const productRatingOrError = this.productService.calculateRating(reviews);
      if (productRatingOrError.isErr()) {
        return Result.fail(new UseCaseErrors.DomainValidation(productRatingOrError.error.message));
      }

      const productRating = productRatingOrError.value;
      product.updateRating(productRating);
      await this.productCommandsRepo.save(product);

      return Result.ok(review._id);
    } catch (error) {
      console.log(error);
      return Result.fail(new UseCaseErrors.UnexpectedError(error));
    }
  };
}
