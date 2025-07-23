import express from 'express';
import { getArticleBySlugController } from './use-cases/getArticleBySlug';
import { searchArticlesController } from './use-cases/searchArticles';
const router = express.Router();

router.get('/', (req, res) => searchArticlesController.execute(req, res));
router.get('/:slug', (req, res) => getArticleBySlugController.execute(req, res));

export default router;
