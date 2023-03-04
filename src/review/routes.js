import express from "express";
import { verifyToken } from '../middleware/verify-token.js';
import { reviewController } from './index.js'
const router = express.Router();


router.get('/', reviewController.searchReviews)
router.post('/', verifyToken, reviewController.createReview)
router.delete('/:id', verifyToken, reviewController.deleteReview)
router.get('/:slug', reviewController.getReview)

export default router;