import express, { Request, Response } from 'express';
import { getCollectionController } from './useCases/getCollection';
import { listCollectionsController } from './useCases/listCollections';
export const collectionRoutes = express.Router();

collectionRoutes.get('/:slug', (req: Request, res: Response) =>
  getCollectionController.execute(req, res),
);
collectionRoutes.get('/', (req: Request, res: Response) =>
  listCollectionsController.execute(req, res),
);
