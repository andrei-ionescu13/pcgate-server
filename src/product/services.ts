//@ts-nocheck
import { NotFoundError } from '../errors';
import { exchangeRatesDb } from '../exchange_rates/index';
import { reviewDb } from '../review/index';
import { productDb } from './index';

//todo make a service class
export const convertPrice = async (products, currency = 'USD') => {
  const exchangeRates = await exchangeRatesDb.listAll();

  return products.map((product) => ({
    ...product,
    originalPrice: product.originalPrice
      ? (product.originalPrice * exchangeRates[currency]).toFixed(2)
      : null,
    price: (product.price * exchangeRates[currency]).toFixed(2),
  }));
};

const getProductBySlug = async (slug, currency) => {
  let product = await productDb.getProductBySlug(slug);

  product = {
    ...product,
    genres: product.genres.map((genre) => genre.name),
    publisher: product.publisher.name,
  };

  product = (await convertPrice([product], currency))[0];

  return product;
};

// const searchProducts = async (query) => {
//   const products = await productDb.searchProducts(query);
//   const count = await productDb.getProductsCount(query);

//   return {
//     products,
//     count
//   };
// };

const listProductReviews = (slug) => productDb.listProductReviews(slug);

const searchProductReviews = async (id) => {
  const reviews = await productDb.searchProductReviews(id);

  return reviews;
};

const calculateRating = async (productId) => {
  const product = await productDb.getProduct(productId);

  if (!product) {
    throw new NotFoundError('product not found');
  }

  const reviews = await reviewDb.listReviewsByProduct(productId);

  const rating = {};
  rating.distribution = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  const publishedReviews = reviews.filter((review) => review.status === 'published');
  publishedReviews.forEach((review) => {
    rating.distribution[review.rating] += 1;
  });
  rating.average = publishedReviews.length
    ? Number.parseFloat(
        publishedReviews.reduce((acc, review) => acc + review.rating, 0) / publishedReviews.length,
      ).toFixed(2)
    : 0;

  await productDb.updateProduct(product._id, { rating });
};

const listNewReleases = async (currency) => {
  let products = await productDb.listNewReleases();

  products = await convertPrice(products, currency);
  return products;
};

const searchProducts = async (query, currency) => {
  let result = await productDb.searchProducts(query);
  result = {
    ...result,
    products: await convertPrice(result.products, currency),
  };

  return result;
};

export const productServices = {
  getProductBySlug,
  searchProducts,
  searchProductReviews,
  calculateRating,
  listNewReleases,
  listProductReviews,
  convertPrice,
};
