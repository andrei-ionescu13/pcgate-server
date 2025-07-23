import { Model } from 'mongoose';
import { Deal } from './model';

export interface DealRepoI {
  listDeals: any;
  getDealBySlug: any;
  listDealProductsBySlug: any;
}

export class DealRepo implements DealRepoI {
  constructor(private dealModel: Model<Deal>) {}

  getDealBySlug = (slug) => this.dealModel.findOne({ slug }).populate('products').exec();

  listDeals = () => this.dealModel.find({}).populate('products').exec();

  listDealProductsBySlug = async (query: { slug: string; page: number; limit: number }) => {
    const { slug, page, limit } = query;

    const result = await this.dealModel.aggregate([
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
}
