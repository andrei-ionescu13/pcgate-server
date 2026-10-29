import { Collection } from 'mongodb';
import { DealDoc } from '../model';
import { DealDto, DealMapper } from '../dealMapper';
import { ProductDto, ProductMapper } from '../../product/productMapper';

interface ListDealProductsBySlugQuery {
  slug: string;
  page: number;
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
    const { slug, page, limit } = query;
    const docs = [];
    const cursor = this.collection.aggregate<DealDoc>([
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
      { $unwind: '$products' },
      { $replaceRoot: { newRoot: '$products' } },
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
      { $skip: page * limit },
      { $limit: limit },
    ]);

    for (let i = 0; i < 6 && (await cursor.hasNext()); i++) {
      docs.push(await cursor.next());
    }

    return {
      products: ProductMapper.toDtoList(docs),
      hasNext: await cursor.hasNext(),
    };
  }
}
