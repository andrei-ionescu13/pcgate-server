import express from 'express';
import type { Request, Response } from 'express';
import { listPublishersController } from './use-cases/listPublishers';
const router = express.Router();

router.get('/', (req: Request, res: Response) => listPublishersController.execute(req, res));

export default router;
