import express from 'express';
import { getArticleBySlugController } from './use-cases/getArticleBySlug';
import { listArticleCategoriesController } from './use-cases/listArticleCategories';
import { listPopularTagsController } from './use-cases/listPopularTags';
import { searchArticlesController } from './use-cases/searchArticles';
const router = express.Router();

router.get('/', (req, res) => searchArticlesController.execute(req, res));
router.get('/categories', (req, res) => listArticleCategoriesController.execute(req, res));
router.get('/popular-tags', (req, res) => listPopularTagsController.execute(req, res));
router.get('/:slug', (req, res) => getArticleBySlugController.execute(req, res));

export default router;
