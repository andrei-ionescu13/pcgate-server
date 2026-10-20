import express from 'express';
import type { Request, Response } from 'express';
import { listLanguagesController } from './useCases/listLanguages';
export const languageRoutes = express.Router();

languageRoutes.get('/', (req: Request, res: Response) => listLanguagesController.execute(req, res));
