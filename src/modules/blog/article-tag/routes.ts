import type { Request, Response } from 'express';
import express from 'express';
import { listArticleTagsController } from './useCases/listArticleTags';
export const articleTagRoutes = express.Router();

articleTagRoutes.get('/', (req: Request, res: Response) =>
  listArticleTagsController.execute(req, res),
);
