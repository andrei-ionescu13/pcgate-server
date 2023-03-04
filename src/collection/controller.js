import { collectionServices } from './index.js';

export const collectionController = {
  getCollection: async (req, res, next) => {
    try {
      const { slug } = req.params;
      const collection = await collectionServices.getCollection(slug);
      res.json(collection);
    } catch (error) {
      next(error);
    }
  },

  listCollectionProducts: async (req, res, next) => {
    const currency = req.cookies.preferredCurrency || 'USD';
    const query = req.query;

    try {
      const { slug } = req.params;
      const products = await collectionServices.listCollectionProducts(slug, query, currency);
      res.json(products);
    } catch (error) {
      next(error);
    }
  },
  listCollections: async (req, res, next) => {
    try {
      const collections = await collectionServices.listCollections();
      res.json(collections);
    } catch (error) {
      next(error);
    }
  }
};