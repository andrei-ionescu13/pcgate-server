import express from 'express';
import type { Request, Response } from 'express';
import { listGenresController } from './use-cases/listGenres';
const router = express.Router();

router.get('/', (req: Request, res: Response) => listGenresController.execute(req, res));

export default router;
