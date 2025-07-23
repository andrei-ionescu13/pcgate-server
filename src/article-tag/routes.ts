import type { Request, Response } from 'express';
import express from 'express';
import { listArticleTagsController } from './useCases/listArticleTags';
const router = express.Router();

router.get('/', (req: Request, res: Response) => listArticleTagsController.execute(req, res));

export default router;
