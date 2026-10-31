import express, { Request, Response } from 'express';
import { verifyToken } from '../../middleware/verify-token';
import { addReviewController } from './useCases/addReview';
import { deleteReviewController } from './useCases/deleteReview';
import { searchUserReviewsController } from './useCases/searchUserReviews';
import { searchProductsController } from '../product/useCases/searchProducts';
import { searchProductReviewsController } from './useCases/searchProductReviews';
import { withToken } from '../../middleware/with-token';

export const reviewRoutes = express.Router();

reviewRoutes.get('/reviews', withToken, (req: Request, res: Response) =>
  searchUserReviewsController.execute(req, res),
);

reviewRoutes.get('/products/:productId/reviews', (req: Request, res: Response) =>
  searchProductReviewsController.execute(req, res),
);

reviewRoutes.post('/reviews', verifyToken, (req: Request, res: Response) =>
  addReviewController.execute(req, res),
);

reviewRoutes.delete('/reviews/:id', verifyToken, (req: Request, res: Response) =>
  deleteReviewController.execute(req, res),
);
