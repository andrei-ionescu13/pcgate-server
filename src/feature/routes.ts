import express from 'express';
import type { Request, Response } from 'express';
import { listFeaturesController } from './useCases/listFeatures';
import { getFeatureBySlugController } from './useCases/getFeatureBySlug';
const router = express.Router();

router.get('/', (req: Request, res: Response) => listFeaturesController.execute(req, res));
router.get('/:slug', (req: Request, res: Response) => getFeatureBySlugController.execute(req, res));

export default router;
