import express from 'express';
import type { Request, Response } from 'express';
import { listDevelopersController } from './useCases/listDevelopers';
import { getDeveloperBySlugController } from './useCases/getDeveloperBySlug';
export const developerRoutes = express.Router();

developerRoutes.get('/', (req: Request, res: Response) =>
  listDevelopersController.execute(req, res),
);

developerRoutes.get('/:slug', (req: Request, res: Response) =>
  getDeveloperBySlugController.execute(req, res),
);
