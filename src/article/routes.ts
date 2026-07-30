import express from 'express';
import { getArticleBySlugController } from './use-cases/getArticleBySlug';
import { listArticlesController } from './use-cases/listArticles';
import { searchArticlesController } from './use-cases/searchArticles';
const router = express.Router();

router.get('/', (req, res) => listArticlesController.execute(req, res));
router.get('/search', (req, res) => searchArticlesController.execute(req, res));
router.get('/:slug', (req, res) => getArticleBySlugController.execute(req, res));

export default router;
