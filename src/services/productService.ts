//@ts-nocheck
import { Product } from '../product/model';

export interface ProductServiceI {
  convertPrice: (exchangeRates: any, products: Product[], currency: string) => Product[];
  calculateRating: (reviews: any) => any;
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

  calculateRating = (reviews: any) => {
    const rating: any = {
      distribution: {
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0,
      },
      average: 0,
    };

    const publishedReviews = reviews.filter((review) => review.status === 'published');

    publishedReviews.forEach((review) => {
      rating.distribution[review.rating] += 1;
    });

    rating.average = publishedReviews.length
      ? Number.parseFloat(
          publishedReviews.reduce((acc, review) => acc + review.rating, 0) /
            publishedReviews.length,
        ).toFixed(2)
      : 0;

    return rating;
  };
}
