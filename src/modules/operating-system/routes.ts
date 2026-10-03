import express, { Request, Response } from 'express';
import { listOperatingSystemsController } from './useCases/listOperatingSystems';
const router = express.Router();

router.get('/', (req: Request, res: Response) => listOperatingSystemsController.execute(req, res));

export default router;
