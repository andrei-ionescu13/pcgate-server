import express, { Request, Response } from 'express';
import { listCurenciesController } from './use-case/listCurencies';
const router = express.Router();

router.get('/', (req: Request, res: Response) => listCurenciesController.execute(req, res));

export default router;
