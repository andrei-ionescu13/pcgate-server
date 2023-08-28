//@ts-nocheck
import { Router } from 'express';
import { createCheckoutSession } from '../controllers/checkout';
import { verifyToken } from '../middleware/verify-token';
const route = Router();

route.post('/', verifyToken, createCheckoutSession);

export default route;
