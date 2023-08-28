//@ts-nocheck
import { reviewDb } from './index';
import { userDb } from '../auth/index';
import { productDb, productServices } from '../product/index';
import { ForbiddenError, NotFoundError } from '../errors';

const createReview = async (props) => {
  const response = await fetch(
    `https://www.purgomalum.com/service/containsprofanity?text=${props.content}`,
  );
  const containsProfanity = await response.json(response);
  props.status = containsProfanity ? 'flagged' : 'published';

  const review = await reviewDb.createReview(props);
  await userDb.addUserReview(review.user, review._id);
  await productDb.addProductReview(review.product, review._id);

  if (!containsProfanity) {
    await productServices.calculateRating(review.product);
  }

  return review;
};

const getReview = async (id) => {
  const review = await reviewDb.getReview(id);
  return review;
};

const deleteReview = async (review, userId) => {
  if (!review.user.equals(userId)) {
    throw new ForbiddenError('Not allowed');
  }

  await reviewDb.deleteReview(review._id);
  await productDb.deleteReview(review.product, review._id);
  await userDb.deleteReview(userId, review._id);
  await productServices.calculateRating(review.product);

  return review;
};

const searchReviews = async (query) => {
  const reviews = await reviewDb.searchReviews(query);
  const count = await reviewDb.getReviewsCount(query);

  return {
    reviews,
    count,
  };
};

export const reviewServices = {
  searchReviews,
  createReview,
  deleteReview,
  getReview,
};
