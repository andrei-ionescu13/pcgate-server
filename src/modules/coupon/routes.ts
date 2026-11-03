import express, { Request, Response } from 'express';
import { searchUsercouponsController } from './useCases/searchUserCoupons';
import { withToken } from '../../middleware/with-token';
import { verifyToken } from '../../middleware/verify-token';
export const couponRoutes = express.Router();

couponRoutes.get('/search', verifyToken, (req: Request, res: Response) =>
  searchUsercouponsController.execute(req, res),
);
