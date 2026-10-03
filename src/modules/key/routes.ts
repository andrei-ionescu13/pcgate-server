import express from 'express';
import type { Request, Response } from 'express';
import { verifyToken } from '../middleware/verify-token';
import { revealKeyController } from './useCases/revealKey';
const router = express.Router();

router.post('/reveal/:keyId', verifyToken, (req: Request, res: Response) =>
  revealKeyController.execute(req, res),
);

export default router;
