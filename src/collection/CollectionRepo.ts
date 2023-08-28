import { ObjectId } from 'mongodb';
import { Model } from 'mongoose';
import { Product } from '../product/model';
import { Repo } from '../repo';
import { Collection } from './model';

export interface CollectionRepoI extends Repo {
  getCollectionBySlug: (slug: string) => Promise<Collection>;
  listCollectionBySlugProducts: (query: {
    slug: string;
    page: number;
    limit: number;
  }) => Promise<{ products: Product[]; hasNext: boolean }>;
  listCollections: () => Promise<Collection[]>;
}

export class CollectionRepo implements CollectionRepoI {
  constructor(private collectionModel: Model<Collection>) {}

  exists = async (id: string) => !!(await this.collectionModel.findById(id));

  getCollectionBySlug = async (slug: string): Promise<Collection> => {
    const result = await this.collectionModel.aggregate([
      {
        $match: {
          slug,
        },
      },
      { $unset: 'products' },
    ]);

    return result[0];
  };

  listCollectionBySlugProducts = async (query: {
    slug: string;
    page: number;
    limit: number;
  }): Promise<{ products: Product[]; hasNext: boolean }> => {
    const { slug, page, limit } = query;

    const result = await this.collectionModel.aggregate([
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
      {
        $facet: {
          products: [{ $skip: page * limit }, { $limit: limit }],
          hasNext: [{ $skip: (page + 1) * limit }, { $limit: limit }],
        },
      },
    ]);

    return {
      products: result?.[0].products,
      hasNext: !!result?.[0].hasNext.length,
    };
  };

  listCollections = async (): Promise<Collection[]> => {
    const result = await this.collectionModel
      .find({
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
      })
      .sort({
        createdAt: 'desc',
      })
      .limit(5);

    return result;
  };
}
