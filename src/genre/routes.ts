import express from 'express';
import type { Request, Response } from 'express';
import { listGenresController } from './use-cases/listGenres';
import { getGenreBySlugController } from './use-cases/getGenreBySlug';
const router = express.Router();

router.get('/', (req: Request, res: Response) => listGenresController.execute(req, res));
router.get('/:slug', (req: Request, res: Response) => getGenreBySlugController.execute(req, res));

export default router;
