import express, { Request, Response } from 'express';
import { verifyToken } from '../../middleware/verify-token';
import { addReviewController } from './useCases/addReview';
import { deleteReviewController } from './useCases/deleteReview';
import { searchUserReviewsController } from './useCases/searchUserReviews';

export const reviewRoutes = express.Router();

reviewRoutes.get('/', (req: Request, res: Response) =>
  searchUserReviewsController.execute(req, res),
);
reviewRoutes.post('/', verifyToken, (req: Request, res: Response) =>
  addReviewController.execute(req, res),
);
reviewRoutes.delete('/:id', verifyToken, (req: Request, res: Response) =>
  deleteReviewController.execute(req, res),
);
