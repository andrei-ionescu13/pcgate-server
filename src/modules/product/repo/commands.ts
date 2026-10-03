import { Collection } from 'mongodb';
import { Product } from '../domain/product';
import { ProductDoc } from '../model';
import { ProductMapper } from '../productMapper';

export interface ProductCommandsRepoI {
  save: (product: Product) => Promise<void>;
  getProduct: (id: string) => Promise<Product | null>;
  getProductBySlug: (slug: string) => Promise<Product | null>;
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
}
