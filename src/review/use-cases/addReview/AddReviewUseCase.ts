import fetch from 'node-fetch';
import { AppError } from '../../../AppError';
import { UserRepo } from '../../../auth/UserRepo';
import { ProductRepo } from '../../../product/ProductRepo';
import { Either, Result, left, right } from '../../../Result';
import { ProductServiceI } from '../../../services/productService';
import { UseCase } from '../../../use-case';
import { UseCaseError } from '../../../UseCaseError';
import { Review } from '../../model';
import { ReviewRepo } from '../../ReviewRepo';
import { AddReviewRequestDto } from './AddReviewRequestDto';

export namespace AddReviewErrors {
  export class ReviewExistsError extends Result<UseCaseError> {
    constructor() {
      super(false, { message: 'Review already exists for this product' } as UseCaseError, null);
    }
  }
}

type Response = Either<
  AddReviewErrors.ReviewExistsError | AppError.UnexpectedError,
  Result<Review>
>;

export class AddReviewUseCase implements UseCase<AddReviewRequestDto, Response> {
  constructor(
    private reviewRepo: ReviewRepo,
    private productRepo: ProductRepo,
    private userRepo: UserRepo,
    private productService: ProductServiceI,
  ) {}

  execute = async (request: AddReviewRequestDto): Promise<Response> => {
    try {
      const props: any = { ...request };
      const { product, userId } = props;
      const found = await this.reviewRepo.findReviewByProductAndUser(product, userId);

      if (found) {
        return left(new AddReviewErrors.ReviewExistsError());
      }

      const response = await fetch(
        `https://www.purgomalum.com/service/containsprofanity?text=${props.content}`,
      );
      const containsProfanity = await response.json();
      props.user = props.userId;
      props.status = containsProfanity ? 'flagged' : 'published';
      const review = await this.reviewRepo.createReview(props);
      await this.userRepo.addUserReview(review.user, review._id);
      await this.productRepo.addProductReview(review.product, review._id);

      if (!containsProfanity) {
        const reviews = await this.reviewRepo.listReviewsByProduct(product);
        const rating = this.productService.calculateRating(reviews);
        await this.productRepo.updateProduct(product._id, { rating });
      }

      return right(Result.ok<Review>(review));
    } catch (error) {
      console.log(error);
      return left(new AppError.UnexpectedError(error));
    }
  };
}
