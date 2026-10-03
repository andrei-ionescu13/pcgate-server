import { collectionDb } from './index';
import { NotFoundError } from '../../errors';
import { productServices } from '../product/index';

const getCollection = async (slug) => {
  const collection = await collectionDb.getCollectionBySlug(slug);

  if (!collection) {
    throw new NotFoundError('collection not found');
  }

  return collection;
};

const listCollectionProducts = async (slug, query, currency) => {
  const result = await collectionDb.listCollectionBySlugProducts(query);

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
  listCollectionProducts,
};
