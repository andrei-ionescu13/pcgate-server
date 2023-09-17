import express from 'express';
import type { Request, Response } from 'express';
import { listDevelopersController } from './useCases/listDevelopers';
import { getDeveloperBySlugController } from './useCases/getDeveloperBySlug';
const router = express.Router();

router.get('/', (req: Request, res: Response) => listDevelopersController.execute(req, res));

router.get('/:slug', (req: Request, res: Response) =>
  getDeveloperBySlugController.execute(req, res),
);

export default router;
