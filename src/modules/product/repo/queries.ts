import { Collection } from 'mongodb';
import { ProductDoc } from '../model';
import { ProductDto, ProductMapper } from '../productMapper';
import { ReviewDto, ReviewMapper } from '../../review/reviewMapper';
import { ReviewDoc } from '../../review/model';

export interface ProductQueriesRepoI {
  getProduct: (id: string) => Promise<ProductDto | null>;
  getProductBySlug: (slug: string) => Promise<ProductDto | null>;
  listNewReleases: () => Promise<ProductDto[]>;
  listProductReviews: (slug: string) => Promise<ReviewDto[]>;
}

export class ProductQueriesRepo implements ProductQueriesRepoI {
  constructor(private collection: Collection<ProductDoc>) {}

  async getProduct(id: string) {
    const pipeline = [
      {
        $match: {
          _id: id,
        },
      },
      {
        $lookup: {
          from: 'discounts',
          localField: 'discount',
          foreignField: '_id',
          as: 'discount',
        },
      },
      {
        $lookup: {
          from: 'keys',
          localField: 'keys',
          foreignField: '_id',
          as: 'keys',
        },
      },
      {
        $addFields: {
          discount: {
            $arrayElemAt: ['$discount', 0],
          },
        },
      },
      {
        $addFields: {
          hasDiscount: {
            $cond: [
              {
                $and: [
                  { $lte: ['$discount.startDate', new Date()] },
                  {
                    $or: [
                      { $eq: ['$discount.endDate', null] },
                      { $gt: ['$discount.endDate', new Date()] },
                    ],
                  },
                ],
              },
              true,
              false,
            ],
          },
        },
      },
      {
        $addFields: {
          price: {
            $cond: {
              if: { $eq: ['$hasDiscount', true] },
              then: {
                $cond: {
                  if: { $eq: ['$discount.type', 'percentage'] },
                  then: {
                    $subtract: [
                      '$price',
                      {
                        $divide: ['$discount.value', { $multiply: ['$price', 100] }],
                      },
                    ],
                  },
                  else: {
                    $subtract: ['$price', '$discount.value'],
                  },
                },
              },
              else: '$price',
            },
          },
          originalPrice: {
            $cond: {
              if: { $eq: ['$hasDiscount', true] },
              then: '$price',
              else: undefined,
            },
          },
        },
      },
      {
        $addFields: {
          discountValue: {
            $cond: {
              if: { $eq: ['$hasDiscount', true] },
              then: {
                $divide: [
                  {
                    $multiply: [
                      {
                        $subtract: ['$originalPrice', '$price'],
                      },
                      100,
                    ],
                  },
                  '$originalPrice',
                ],
              },
              else: 0,
            },
          },
        },
      },
      {
        $addFields: {
          keys: {
            $filter: {
              input: '$keys',
              as: 'key',
              cond: { $eq: ['$$key.availability', 'available'] },
            },
          },
        },
      },
    ];
    const doc = await this.collection.aggregate<ProductDoc>(pipeline).next();
    if (!doc) return null;

    return ProductMapper.toDto(doc);
  }

  async getProductBySlug(slug: string) {
    const pipeline = [
      {
        $match: {
          slug,
        },
      },
      {
        $lookup: {
          from: 'discounts',
          localField: 'discount',
          foreignField: '_id',
          as: 'discount',
        },
      },
      {
        $lookup: {
          from: 'keys',
          localField: 'keys',
          foreignField: '_id',
          as: 'keys',
        },
      },
      {
        $addFields: {
          discount: {
            $arrayElemAt: ['$discount', 0],
          },
        },
      },
      {
        $addFields: {
          hasDiscount: {
            $cond: [
              {
                $and: [
                  { $lte: ['$discount.startDate', new Date()] },
                  {
                    $or: [
                      { $eq: ['$discount.endDate', null] },
                      { $gt: ['$discount.endDate', new Date()] },
                    ],
                  },
                ],
              },
              true,
              false,
            ],
          },
        },
      },
      {
        $addFields: {
          price: {
            $cond: {
              if: { $eq: ['$hasDiscount', true] },
              then: {
                $cond: {
                  if: { $eq: ['$discount.type', 'percentage'] },
                  then: {
                    $subtract: [
                      '$price',
                      {
                        $divide: ['$discount.value', { $multiply: ['$price', 100] }],
                      },
                    ],
                  },
                  else: {
                    $subtract: ['$price', '$discount.value'],
                  },
                },
              },
              else: '$price',
            },
          },
          originalPrice: {
            $cond: {
              if: { $eq: ['$hasDiscount', true] },
              then: '$price',
              else: undefined,
            },
          },
        },
      },
      {
        $addFields: {
          discountValue: {
            $cond: {
              if: { $eq: ['$hasDiscount', true] },
              then: {
                $divide: [
                  {
                    $multiply: [
                      {
                        $subtract: ['$originalPrice', '$price'],
                      },
                      100,
                    ],
                  },
                  '$originalPrice',
                ],
              },
              else: 0,
            },
          },
        },
      },
      {
        $addFields: {
          keys: {
            $filter: {
              input: '$keys',
              as: 'key',
              cond: { $eq: ['$$key.availability', 'available'] },
            },
          },
        },
      },
    ];
    const doc = await this.collection.aggregate<ProductDoc>(pipeline).next();
    if (!doc) return null;

    return ProductMapper.toDto(doc);
  }

  async listNewReleases() {
    const pipeline = [
      {
        $match: {},
      },
      {
        $limit: 12,
      },
      {
        $lookup: {
          from: 'platforms',
          localField: 'platform',
          foreignField: '_id',
          as: 'platform',
        },
      },
    ];
    const docs = await this.collection.aggregate(pipeline).toArray();

    return ProductMapper.toDtoList(docs);
  }

  //todo move to review repo
  async listProductReviews(slug: string) {
    const pipeline = [
      {
        $match: { slug },
      },
      {
        $project: {
          _id: 0,
          reviews: '$reviews',
        },
      },
      {
        $lookup: {
          from: 'reviews',
          localField: 'reviews',
          foreignField: '_id',
          as: 'reviews',
        },
      },
      { $unwind: '$reviews' },
      { $replaceRoot: { newRoot: '$reviews' } },
      {
        $match: {
          status: 'published',
        },
      },
    ];
    const docs = await this.collection.aggregate<ReviewDoc>(pipeline).toArray();
    return ReviewMapper.toDomainList(docs);
  }
}
