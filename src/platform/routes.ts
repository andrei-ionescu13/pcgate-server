import express from 'express';
import type { Request, Response } from 'express';
import { listPlatformsController } from './use-cases/listPlatforms';
const router = express.Router();

router.get('/', (req: Request, res: Response) => listPlatformsController.execute(req, res));

export default router;
