import express, { Request, Response } from 'express';
import { getDealController } from './useCases/getDeal';
import { listDealsController } from './useCases/listDeals';
import { listDealProductsBySlugController } from './useCases/listCollectionProductsBySlug';

export const dealRoutes = express.Router();

dealRoutes.get('/:slug', (req: Request, res: Response) => getDealController.execute(req, res));
dealRoutes.get('/:slug/products', (req: Request, res: Response) =>
  listDealProductsBySlugController.execute(req, res),
);
dealRoutes.get('/', (req: Request, res: Response) => listDealsController.execute(req, res));
