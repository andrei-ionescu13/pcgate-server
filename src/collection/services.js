import { collectionDb } from './index.js';
import { NotFoundError } from '../errors.js';
import { productServices } from '../product/index.js';

const getCollection = async (slug) => {
  const collection = await collectionDb.getCollectionBySlug(slug);

  if (!collection) {
    throw new NotFoundError('collection not found');
  }

  return collection;
};

const listCollectionProducts = async (slug, query, currency) => {
  const result = await collectionDb.listCollectionBySlugProducts(slug, query);

  if (!result) {
    throw new NotFoundError('collection not found');
  }

  result.products = await productServices.convertPrice(result.products, currency);

  return result;
};

const listCollections = () => collectionDb.listCollections();

export const collectionServices = {
  getCollection,
  listCollections,
  listCollectionProducts
};