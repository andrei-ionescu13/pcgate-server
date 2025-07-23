import express, { Request, Response } from 'express';
import { getDealController } from './useCases/getDeal';
import { listDealProductBySlugController } from './useCases/listCollectionProductBySlug';
import { listDealsController } from './useCases/listDeals';

const router = express.Router();

router.get('/:slug', (req: Request, res: Response) => getDealController.execute(req, res));
router.get('/:slug/products', (req: Request, res: Response) =>
  listDealProductBySlugController.execute(req, res),
);
router.get('/', (req: Request, res: Response) => listDealsController.execute(req, res));

export default router;
