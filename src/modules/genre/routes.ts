import express from 'express';
import type { Request, Response } from 'express';
import { listGenresController } from './useCases/listGenres';
export const genreRoutes = express.Router();

genreRoutes.get('/', (req: Request, res: Response) => listGenresController.execute(req, res));
