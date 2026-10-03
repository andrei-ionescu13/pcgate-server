import express from 'express';
import type { Request, Response } from 'express';
import { listGenresController } from './useCases/listGenres';
import { getGenreBySlugController } from './useCases/getGenreBySlug';
const router = express.Router();

router.get('/', (req: Request, res: Response) => listGenresController.execute(req, res));
router.get('/:slug', (req: Request, res: Response) => getGenreBySlugController.execute(req, res));

export default router;
