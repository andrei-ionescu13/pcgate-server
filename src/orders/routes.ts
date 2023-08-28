import express from 'express';
import type { Request, Response } from 'express';
import { verifyToken } from '../middleware/verify-token';
import { searchOrdersController } from './use-cases/searchOrders';
import { getUserOrderController } from './use-cases/getOrder';

const router = express.Router();

router.get('/', verifyToken, (req: Request, res: Response) =>
  searchOrdersController.execute(req, res),
);

router.get('/:orderId', verifyToken, (req: Request, res: Response) =>
  getUserOrderController.execute(req, res),
);

export default router;
