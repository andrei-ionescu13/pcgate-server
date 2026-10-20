import express, { Request, Response } from 'express';
import { listArticleCategoriesController } from './useCases/listArticleCategories';
export const articleCategoryRoutes = express.Router();

articleCategoryRoutes.get('/', (req: Request, res: Response) =>
  listArticleCategoriesController.execute(req, res),
);
