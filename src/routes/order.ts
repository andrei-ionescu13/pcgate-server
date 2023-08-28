//@ts-nocheck
import { Router } from 'express';
import { listOrders, getOrder } from '../controllers/order';
import { verifyToken } from '../middleware/verify-token';
const route = Router();

route.get('/', verifyToken, listOrders);
route.get('/:id', verifyToken, getOrder);

export default route;
