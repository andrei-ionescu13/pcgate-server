import express from 'express';
import type { Request, Response } from 'express';
import { keysController } from './controller';
import { verifyToken } from '../middleware/verify-token';
import { revealKeyController } from './use-cases/revealKey';
const router = express.Router();

router.post('/reveal/:productId', verifyToken, (req: Request, res: Response) =>
  revealKeyController.execute(req, res),
);

export default router;
