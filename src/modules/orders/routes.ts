import type { Request, Response } from 'express';
import express from 'express';
import { verifyToken } from '../../middleware/verify-token';
import { getUserOrderController } from './useCases/getOrder';
import { searchOrdersController } from './useCases/searchUserOrders';

export const orderRoutes = express.Router();

orderRoutes.get('/', verifyToken, (req: Request, res: Response) =>
  searchOrdersController.execute(req, res),
);

orderRoutes.get('/:orderId', verifyToken, (req: Request, res: Response) =>
  getUserOrderController.execute(req, res),
);
