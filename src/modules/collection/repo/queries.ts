import { Collection } from 'mongodb';
import { CollectionDoc } from '../model';
import { CollectionDto, CollectionMapper } from '../collectionMapper';

export interface CollectionQueriesRepoI {
  getCollectionBySlug: (slug: string) => Promise<CollectionDto | null>;
  listCollections: () => Promise<CollectionDto[]>;
}

export class CollectionQueriesRepo implements CollectionQueriesRepoI {
  constructor(private collection: Collection<CollectionDoc>) {}

  async getCollectionBySlug(slug: string) {
    const doc = await this.collection
      .aggregate<CollectionDoc>([
        {
          $match: {
            slug,
          },
        },
        { $unset: 'products' },
      ])
      .next();
    if (!doc) return null;

    return CollectionMapper.toDto(doc);
  }

  async listCollections() {
    const docs = await this.collection
      .aggregate([
        {
          $match: {
            $or: [
              {
                $and: [
                  {
                    endDate: {
                      $gte: Date.now(),
                      $exists: true,
                      $ne: null,
                    },
                  },
                  {
                    startDate: {
                      $lte: Date.now(),
                    },
                  },
                ],
              },
              {
                $and: [
                  {
                    endDate: null,
                  },
                  {
                    startDate: {
                      $lte: Date.now(),
                    },
                  },
                ],
              },
            ],
          },
        },
        {
          $sort: {
            createdAt: 'desc',
          },
        },
        { $limit: 5 },
      ])
      .toArray();

    return CollectionMapper.toDtoList(docs);
  }
}
