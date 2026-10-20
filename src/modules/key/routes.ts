import express from 'express';
import type { Request, Response } from 'express';
import { revealKeyController } from './useCases/revealKey';
import { verifyToken } from '../../middleware/verify-token';
export const keyRoutes = express.Router();

keyRoutes.post('/reveal/:keyId', verifyToken, (req: Request, res: Response) =>
  revealKeyController.execute(req, res),
);
