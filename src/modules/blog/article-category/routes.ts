import express, { Request, Response } from 'express';
import { listArticleCategoriesController } from './use-cases/listArticleCategories';
const router = express.Router();

router.get('/', (req: Request, res: Response) => listArticleCategoriesController.execute(req, res));

export default router;
