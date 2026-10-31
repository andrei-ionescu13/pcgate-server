import express, { Request, Response } from 'express';
import { searchUsercouponsController } from './useCases/searchUserCoupons';
import { withToken } from '../../middleware/with-token';
export const couponRoutes = express.Router();

couponRoutes.get('/search', withToken, (req: Request, res: Response) =>
  searchUsercouponsController.execute(req, res),
);
