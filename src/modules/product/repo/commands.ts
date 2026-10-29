import { Collection } from 'mongodb';
import { Product } from '../domain/product';
import { ProductDoc } from '../model';
import { ProductMapper } from '../productMapper';

interface SearchProductsFilter {
  name: string;
  slug: string;
  count: number;
}

const DEFAULT_LIMIT = 36;
const DEFAULT_PAGE = 0;

const getPage = (queryPage) => {
  if (queryPage) {
    try {
      return Number.parseInt(queryPage) - 1;
    } catch (error) {
      console.error(error);
      return DEFAULT_PAGE;
    }
  }

  return DEFAULT_PAGE;
};

const getLimit = (queryLimit) => {
  if (queryLimit) {
    try {
      const limit = Number.parseInt(queryLimit);

      return limit > DEFAULT_LIMIT ? DEFAULT_LIMIT : limit;
    } catch (error) {
      console.error(error);
      return DEFAULT_LIMIT;
    }
  }

  return DEFAULT_LIMIT;
};

interface SearchProductsQuery {
  keyword?: string;
  limit?: number;
  os?: string[];
  genres?: string[];
  sortBy?: string;
  platforms?: string[];
  features?: string[];
  developers?: string[];
  publishers?: string[];
  price_min?: number;
  price_max?: number;
  page?: number;
}

export interface ProductCommandsRepoI {
  save: (product: Product) => Promise<void>;
  getProduct: (id: string) => Promise<Product | null>;
  getProductBySlug: (slug: string) => Promise<Product | null>;
  listProductsByIds: (ids: string[]) => Promise<Product[]>;
}

export class ProductCommandsRepo implements ProductCommandsRepoI {
  constructor(private collection: Collection<ProductDoc>) {}

  async save(product: Product) {
    const persistence = ProductMapper.toPersistence(product);
    await this.collection.updateOne({ _id: product._id }, { $set: persistence }, { upsert: true });
  }

  async getProduct(id: string) {
    const doc = await this.collection.findOne({ _id: id });
    if (!doc) return null;

    return ProductMapper.toDomain(doc);
  }

  async getProductBySlug(slug: string) {
    const doc = await this.collection.findOne({ slug });
    if (!doc) return null;

    return ProductMapper.toDomain(doc);
  }

  async listProductsByIds(ids: string[]) {
    const docs = await this.collection
      .find({
        _id: {
          $in: ids,
        },
      })
      .toArray();

    return ProductMapper.toDomainList(docs);
  }
}
