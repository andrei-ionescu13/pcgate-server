import type { Request, Response } from 'express';
import express from 'express';
import { verifyToken } from '../middleware/verify-token';
import { getUserOrderController } from './use-cases/getOrder';
import { getUserOrderByStripeIdController } from './use-cases/getOrderByStripeId';
import { searchOrdersController } from './use-cases/searchOrders';

const router = express.Router();

router.get('/', verifyToken, (req: Request, res: Response) =>
  searchOrdersController.execute(req, res),
);

router.get('/:orderId', verifyToken, (req: Request, res: Response) =>
  getUserOrderController.execute(req, res),
);
router.get('/checkout/:stripeId', verifyToken, (req: Request, res: Response) =>
  getUserOrderByStripeIdController.execute(req, res),
);

export default router;
