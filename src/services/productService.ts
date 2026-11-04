import { DomainValidationError } from '../modules/blog/article/domain/status';
import { Product } from '../modules/product/domain/product';
import { ProductRating } from '../modules/product/domain/productRating';
import { ProductDto } from '../modules/product/productMapper';
import { Review } from '../modules/review/domain/review';
import { ReviewRating } from '../modules/review/domain/reviewRating';
import { Result } from '../result';

export interface ProductServiceI {
  calculateRating: (reviews: Review[]) => Result<ProductRating, DomainValidationError>;
}

export class ProductService implements ProductServiceI {
  calculateRating = (reviews: Review[]): Result<ProductRating, DomainValidationError> => {
    const distribution = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };
    let average = 0;

    const publishedReviews = reviews.filter((review) => review.status.value === 'published');

    publishedReviews.forEach((review) => {
      distribution[review.rating.value] += 1;
    });

    average;
    publishedReviews.reduce((acc, review) => acc + review.rating.value, 0) /
      publishedReviews.length;

    const ratingOrError = ProductRating.create({
      average: average,
      distribution,
    });

    if (ratingOrError.isErr()) {
      return Result.fail(new DomainValidationError(ratingOrError.error.message));
    }

    const rating = ratingOrError.value;
    return Result.ok(rating);
  };
}
