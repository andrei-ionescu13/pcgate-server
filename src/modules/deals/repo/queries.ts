import { Collection } from 'mongodb';
import { DealDoc } from '../model';
import { DealDto, DealMapper } from '../dealMapper';
import { ProductDto, ProductMapper } from '../../product/productMapper';
import { ProductDoc, ProductPopulatedDoc } from '../../product/model';

interface ListDealProductsBySlugQuery {
  slug: string;
  cursor?: string;
  limit: number;
}

export interface DealQueriesRepoI {
  listDeals: () => Promise<DealDto[]>;
  getDealBySlug: (slug: string) => Promise<DealDto | null>;
  listDealProductsBySlug: (
    query: ListDealProductsBySlugQuery,
  ) => Promise<{ products: ProductDto[]; hasNext: boolean }>;
}

export class DealQueriesRepo implements DealQueriesRepoI {
  constructor(private collection: Collection<DealDoc>) {}

  async getDealBySlug(slug: string) {
    const doc = await this.collection
      .aggregate<DealDoc>([
        {
          $match: {
            slug,
          },
        },
        {
          $lookup: {
            from: 'products',
            localField: 'products',
            foreignField: '_id',
            as: 'products',
          },
        },
      ])
      .next();
    if (!doc) return null;

    return DealMapper.toDto(doc);
  }

  async listDeals() {
    const docs = await this.collection
      .aggregate<DealDoc>([
        {
          $match: {},
        },
        {
          $lookup: {
            from: 'products',
            localField: 'products',
            foreignField: '_id',
            as: 'products',
          },
        },
      ])
      .toArray();

    return DealMapper.toDtoList(docs);
  }

  async listDealProductsBySlug(query: ListDealProductsBySlugQuery) {
    const { slug, cursor, limit = 8 } = query;

    const pipeline = [
      { $match: { slug } },
      {
        $lookup: {
          from: 'products',
          localField: 'products',
          foreignField: '_id',
          as: 'products',
        },
      },
      { $unwind: '$products' },
      { $replaceRoot: { newRoot: '$products' } },
      ...(cursor ? [{ $match: { _id: { $gt: cursor } } }] : []),
      { $sort: { _id: 1 } },
      {
        $lookup: {
          from: 'platforms',
          localField: 'platform',
          foreignField: '_id',
          as: 'platform',
        },
      },
      {
        $addFields: {
          platform: { $arrayElemAt: ['$platform', 0] },
        },
      },
      { $limit: limit + 1 },
    ];

    const docs = await this.collection.aggregate<ProductPopulatedDoc>(pipeline).toArray();

    const hasNext = docs.length > limit;
    const products = docs.slice(0, limit);

    return {
      products: ProductMapper.toDtoList(products),
      nextCursor: hasNext ? products[products.length - 1]._id : null,
      hasNext,
    };
  }
}
