import express, { Request, Response } from 'express';
import { searchUsercouponsController } from './useCases/searchUserCoupons';
export const couponRoutes = express.Router();

couponRoutes.get('/search', (req: Request, res: Response) =>
  searchUsercouponsController.execute(req, res),
);
