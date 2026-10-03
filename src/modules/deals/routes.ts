import express, { Request, Response } from 'express';
import { getDealController } from './useCases/getDeal';
import { listDealsController } from './useCases/listDeals';
import { listDealProductsBySlugController } from './useCases/listCollectionProductsBySlug';

const router = express.Router();

router.get('/:slug', (req: Request, res: Response) => getDealController.execute(req, res));
router.get('/:slug/products', (req: Request, res: Response) =>
  listDealProductsBySlugController.execute(req, res),
);
router.get('/', (req: Request, res: Response) => listDealsController.execute(req, res));

export default router;
