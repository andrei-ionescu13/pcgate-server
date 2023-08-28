import express, { Request, Response } from 'express';
import { verifyToken } from '../middleware/verify-token';
import { reviewController } from './index';
import { addReviewController } from './use-cases/addReview';
import { deleteReviewController } from './use-cases/deleteReview';
const router = express.Router();

// router.get('/', reviewController.searchReviews);
// router.get('/:slug', reviewController.getReview);
router.post('/', verifyToken, (req: Request, res: Response) =>
  addReviewController.execute(req, res),
);
router.delete('/:id', verifyToken, (req: Request, res: Response) =>
  deleteReviewController.execute(req, res),
);

export default router;
