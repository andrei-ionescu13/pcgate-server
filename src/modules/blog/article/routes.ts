import express from 'express';
import { getArticleBySlugController } from './useCases/getArticleBySlug';
import { listArticlesController } from './useCases/listArticles';
import { searchArticlesController } from './useCases/searchArticles';

export const articleRoutes = express.Router();

articleRoutes.get('/', (req, res) => listArticlesController.execute(req, res));
articleRoutes.get('/search', (req, res) => searchArticlesController.execute(req, res));
articleRoutes.get('/:slug', (req, res) => getArticleBySlugController.execute(req, res));
