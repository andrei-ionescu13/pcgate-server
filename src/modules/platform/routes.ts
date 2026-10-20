import express from 'express';
import type { Request, Response } from 'express';
import { listPlatformsController } from './useCases/listPlatforms';
export const platformRoutes = express.Router();

platformRoutes.get('/', (req: Request, res: Response) => listPlatformsController.execute(req, res));
