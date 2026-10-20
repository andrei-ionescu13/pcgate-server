import express, { Request, Response } from 'express';
import { listCurenciesController } from './useCases/listCurencies';
export const currencyRoutes = express.Router();

currencyRoutes.get('/', (req: Request, res: Response) => listCurenciesController.execute(req, res));
