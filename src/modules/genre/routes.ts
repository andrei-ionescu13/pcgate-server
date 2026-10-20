import express from 'express';
import type { Request, Response } from 'express';
import { listGenresController } from './useCases/listGenres';
import { getGenreBySlugController } from './useCases/getGenreBySlug';
export const genreRoutes = express.Router();

genreRoutes.get('/', (req: Request, res: Response) => listGenresController.execute(req, res));
genreRoutes.get('/:slug', (req: Request, res: Response) =>
  getGenreBySlugController.execute(req, res),
);
