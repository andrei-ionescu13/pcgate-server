import express from 'express';
import type { Request, Response } from 'express';
import { listPublishersController } from './useCases/listPublishers';
export const publisherRoutes = express.Router();

publisherRoutes.get('/', (req: Request, res: Response) =>
  listPublishersController.execute(req, res),
);
