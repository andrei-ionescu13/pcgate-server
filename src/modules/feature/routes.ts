import express from 'express';
import type { Request, Response } from 'express';
import { listFeaturesController } from './useCases/listFeatures';
import { getFeatureBySlugController } from './useCases/getFeatureBySlug';
export const featureRoutes = express.Router();

featureRoutes.get('/', (req: Request, res: Response) => listFeaturesController.execute(req, res));
featureRoutes.get('/:slug', (req: Request, res: Response) =>
  getFeatureBySlugController.execute(req, res),
);
