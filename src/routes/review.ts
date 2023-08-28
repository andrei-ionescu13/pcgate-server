//@ts-nocheck
import { Router } from 'express';
import { addReview, deleteReview } from '../controllers/review';
import { verifyToken } from '../middleware/verify-token';
const route = Router();

route.post('/', verifyToken, addReview);
route.delete('/', verifyToken, deleteReview);

export default route;
