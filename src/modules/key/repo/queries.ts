import { Collection } from 'mongodb';
import { KeyDto, KeyMapper } from '../keyMapper';
import { KeyDoc } from '../model';
import { Key } from '../domain/key';

export interface KeyQueriesRepoI {
  getKeysByProduct: (productId: string) => Promise<KeyDto[]>;
}

export class KeyQueriesRepo implements KeyQueriesRepoI {
  constructor(private collection: Collection<KeyDoc>) {}

  async getKeysByProduct(productId: string) {
    const docs = await this.collection.find({ product: productId }).toArray();
    return KeyMapper.toDtoList(docs);
  }
}
