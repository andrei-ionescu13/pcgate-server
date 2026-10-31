import { Collection } from 'mongodb';
import { KeyDto, KeyMapper } from '../keyMapper';
import { KeyDoc } from '../model';
import { Key } from '../domain/key';

export interface KeyQueriesRepoI {
  getAvailableKeyCountByProduct: (productId: string) => Promise<number>;
}

export class KeyQueriesRepo implements KeyQueriesRepoI {
  constructor(private collection: Collection<KeyDoc>) {}

  async getAvailableKeyCountByProduct(productId: string) {
    const result = await this.collection
      .aggregate([
        {
          $match: { product: productId, status: 'secret', availability: 'available' },
        },
        { $count: 'count' },
      ])
      .next();

    return result?.count ?? 0;
  }
}
