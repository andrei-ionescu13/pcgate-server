import express, { Request, Response } from 'express';
import { listOperatingSystemsController } from './useCases/listOperatingSystems';
import { searchOperatingSystemsController } from './useCases/searchOperatingSystems';
const router = express.Router();

router.get('/search', (req: Request, res: Response) =>
  searchOperatingSystemsController.execute(req, res),
);
router.get('/', (req: Request, res: Response) => listOperatingSystemsController.execute(req, res));

export default router;
