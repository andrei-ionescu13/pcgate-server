import { articleDb } from './index.js';
import { articleServices } from './index.js';

export const articleController = {
  getArticle: async (req, res) => {
    const { slug } = req.params;
    const article = await articleDb.getArticleBySlug(slug)
    res.json(article)
  },


  searchArticles: async (req, res, next) => {
    try {
      const result = await articleServices.searchArticles(req.query)
      res.json(result)
    } catch (error) {
      next(error)
    }
  },
}