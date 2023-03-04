import { reviewDb, reviewServices } from './index.js';
import { productServices } from '../product/index.js';
import { userServices } from '../users/index.js';
import { ForbiddenError, NotFoundError } from '../errors.js';

export const reviewController = {
  createReview: async (req, res, next) => {
    try {
      const params = req.body;
      params.user = req.user;

      const exists = await reviewDb.findReviewByProductAndUser(params.product, params.user);

      if (exists) {
        throw new ForbiddenError('not allowed');
      }

      const review = await reviewServices.createReview(params);

      res.status(201).json({ review });
    } catch (error) {
      next(error);
    }
  },

  deleteReview: async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = req.user;
      const review = await reviewServices.getReview(id);

      if (!review) {
        throw new NotFoundError('review not found');
      }

      await reviewServices.deleteReview(review, userId);

      res.status(201).json({ review });
    } catch (error) {
      next(error)
    }
  },

  getReview: async (req, res) => {
    const { slug } = req.params;
    const review = await reviewDb.getReviewBySlug(slug);
    res.json(review);
  },


  searchReviews: async (req, res, next) => {
    try {
      const result = await reviewServices.searchReviews(req.query);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
};