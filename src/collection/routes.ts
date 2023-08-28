import express, { Request, Response } from 'express';
import { getCollectionController } from './use-cases/getCollection';
import { listCollectionProductBySlugController } from './use-cases/listCollectionProductBySlug';
import { listCollectionsController } from './use-cases/listCollections';
const router = express.Router();

router.get('/:slug', (req: Request, res: Response) => getCollectionController.execute(req, res));
router.get('/:slug/products', (req: Request, res: Response) =>
  listCollectionProductBySlugController.execute(req, res),
);
router.get('/', (req: Request, res: Response) => listCollectionsController.execute(req, res));

export default router;
