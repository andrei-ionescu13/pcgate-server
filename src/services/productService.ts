import { DomainValidationError } from '../modules/blog/article/domain/status';
import { ProductRating } from '../modules/product/domain/productRating';
import { Product } from '../modules/product/model';
import { ProductDto } from '../modules/product/productMapper';
import { Review } from '../modules/review/domain/review';
import { ReviewRating } from '../modules/review/domain/reviewRating';
import { Result } from '../result';

export interface ProductServiceI {
  convertPrice: (exchangeRates: any, products: ProductDto[], currency: string) => ProductDto[];
  calculateRating: (reviews: Review[]) => Result<ProductRating, DomainValidationError>;
}

export class ProductService implements ProductServiceI {
  convertPrice = (exchangeRates: any, products: Product[], currency = 'USD'): Product[] => {
    return products.map((product) => ({
      ...product,
      initialPrice: product.initialPrice
        ? (product.initialPrice * exchangeRates[currency]).toFixed(2)
        : null,
      price: (product.price * exchangeRates[currency]).toFixed(2),
    }));
  };

  calculateRating = (reviews: Review[]): Result<ProductRating, DomainValidationError> => {
    const distribution = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };
    let average = '0';

    const publishedReviews = reviews.filter((review) => review.status.value === 'published');

    publishedReviews.forEach((review) => {
      distribution[review.rating.value] += 1;
    });

    average = (
      publishedReviews.reduce((acc, review) => acc + review.rating.value, 0) /
      publishedReviews.length
    ).toFixed(2);

    const ratingOrError = ProductRating.create({
      average: Number.parseFloat(average),
      distribution,
    });

    if (ratingOrError.isErr()) {
      return Result.fail(new DomainValidationError(ratingOrError.error.message));
    }

    const rating = ratingOrError.value;
    return Result.ok(rating);
  };
}
