import express, { Request, Response } from 'express';
import { listOperatingSystemsController } from './useCases/listOperatingSystems';
export const operatingSystemRoutes = express.Router();

operatingSystemRoutes.get('/', (req: Request, res: Response) =>
  listOperatingSystemsController.execute(req, res),
);
