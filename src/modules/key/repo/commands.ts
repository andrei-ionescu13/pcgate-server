import { Collection, ObjectId } from 'mongodb';
import { KeyMapper } from '../keyMapper';
import { KeyDoc } from '../model';
import { Key } from '../domain/key';

export interface KeyCommandsRepoI {
  save: (key: Key) => Promise<void>;
  saveMultiple: (keys: Key[]) => Promise<void>;
  getKey: (id: string) => Promise<Key | null>;
  getRandomKeysForProduct: (productId: string, count: number) => Promise<Key[]>;
  listKeys(ids: string[]): Promise<Key[]>;
}

export class KeyCommandsRepo implements KeyCommandsRepoI {
  constructor(private collection: Collection<KeyDoc>) {}

  getKey = async (id: string): Promise<Key | null> => {
    const doc = await this.collection.findOne({ _id: id });
    if (!doc) return null;

    const key = KeyMapper.toDomain(doc);
    return key;
  };

  async getRandomKeysForProduct(productId: string, count: number) {
    const docs = await this.collection
      .aggregate<KeyDoc>([
        {
          $match: {
            product: productId,
            status: 'secret',
            availability: 'available',
          },
        },
        { $sample: { size: count } },
      ])
      .toArray();

    return KeyMapper.toDomainList(docs);
  }

  save = async (key: Key): Promise<void> => {
    const persistence = KeyMapper.topersistence(key);
    await this.collection.updateOne({ _id: key._id }, { $set: persistence }, { upsert: true });
  };

  async saveMultiple(keys: Key[]) {
    const operations = keys.map((key) => {
      const persistence = KeyMapper.topersistence(key);
      const { _id, ...updateFields } = persistence;

      return {
        updateOne: {
          filter: { _id: key._id },
          update: { $set: updateFields },
          upsert: true,
        },
      };
    });

    await this.collection.bulkWrite(operations);
  }

  async listKeys(ids: string[]) {
    const docs = await this.collection.find({ _id: { $in: ids } }).toArray();
    return KeyMapper.toDomainList(docs);
  }
}
