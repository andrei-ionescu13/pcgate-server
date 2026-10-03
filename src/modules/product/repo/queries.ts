import { Collection } from 'mongodb';
import { ProductDoc } from '../model';
import { ProductDto, ProductMapper } from '../productMapper';
import { ReviewDto, ReviewMapper } from '../../review/reviewMapper';
import { ReviewDoc } from '../../review/model';

const DEFAULT_LIMIT = 36;
const DEFAULT_PAGE = 0;

const getPage = (queryPage) => {
  if (queryPage) {
    try {
      return Number.parseInt(queryPage) - 1;
    } catch (error) {
      console.error(error);
      return DEFAULT_PAGE;
    }
  }

  return DEFAULT_PAGE;
};

const getLimit = (queryLimit) => {
  if (queryLimit) {
    try {
      const limit = Number.parseInt(queryLimit);

      return limit > DEFAULT_LIMIT ? DEFAULT_LIMIT : limit;
    } catch (error) {
      console.error(error);
      return DEFAULT_LIMIT;
    }
  }

  return DEFAULT_LIMIT;
};

interface SearchProductsQuery {
  keyword?: string;
  limit?: number;
  os?: string[];
  genres?: string[];
  sortBy?: string;
  platforms?: string[];
  features?: string[];
  developers?: string[];
  publishers?: string[];
  price_min?: number;
  price_max?: number;
  page?: number;
}

interface SearchProductsFilter {
  name: string;
  slug: string;
  count: number;
}

export interface ProductQueriesRepoI {
  getProduct: (id: string) => Promise<ProductDto | null>;
  getProductBySlug: (slug: string) => Promise<ProductDto | null>;
  listNewReleases: () => Promise<ProductDto[]>;
  listProductReviews: (slug: string) => Promise<ReviewDto[]>;
  searchProducts: (query: SearchProductsQuery) => Promise<{
    products: ProductDto[];
    count: number;
    filters: {
      features: SearchProductsFilter;
      genres: SearchProductsFilter;
      operatingSystems: SearchProductsFilter;
      platforms: SearchProductsFilter;
      publishers: SearchProductsFilter;
      developers: SearchProductsFilter;
    };
  }>;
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

  searchProducts = async (query: SearchProductsQuery) => {
    let {
      keyword,
      limit,
      os,
      genres,
      sortBy,
      platforms,
      price_min,
      price_max,
      page,
      developers,
      features,
      publishers,
    } = query;
    limit = getLimit(limit);

    sortBy = !!sortBy ? sortBy : 'release_date';
    page = getPage(page);

    const mappedSortBy = {
      name: {
        key: 'title',
        order: 1,
      },
      price_asc: {
        key: 'price',
        order: 1,
      },
      price_desc: {
        key: 'price',
        order: -1,
      },
      discount: {
        key: 'discount',
        order: -1,
      },
      release_date: {
        key: 'releaseDate',
        order: -1,
      },
    };
    const sortByKey = mappedSortBy[sortBy].key;
    const sortByOrder = mappedSortBy[sortBy].order;

    const orQuery: any[] = [];

    if (os?.length) {
      orQuery.push({
        $and: os.map((x) => ({
          'os.name': {
            $regex: x,
            $options: 'i',
          },
        })),
      });
    }

    if (genres?.length) {
      orQuery.push({
        $and: genres.map((x) => ({
          'genres.name': {
            $regex: x,
            $options: 'i',
          },
        })),
      });
    }

    if (developers?.length) {
      orQuery.push({
        $and: developers.map((x) => ({
          'developers.name': {
            $regex: x,
            $options: 'i',
          },
        })),
      });
    }

    if (features?.length) {
      orQuery.push({
        $and: features.map((x) => ({
          'features.name': {
            $regex: x,
            $options: 'i',
          },
        })),
      });
    }

    if (platforms?.length) {
      orQuery.push({
        $and: platforms.map((x) => ({
          'platform.name': {
            $regex: x,
            $options: 'i',
          },
        })),
      });
    }

    if (publishers?.length) {
      orQuery.push({
        $and: publishers.map((x) => ({
          'publisher.name': {
            $regex: x,
            $options: 'i',
          },
        })),
      });
    }

    const [result] = await this.collection
      .aggregate([
        {
          $lookup: {
            from: 'genres',
            localField: 'genres',
            foreignField: '_id',
            as: 'genres',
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
            from: 'platforms',
            localField: 'platform',
            foreignField: '_id',
            as: 'platform',
          },
        },
        {
          $lookup: {
            from: 'features',
            localField: 'features',
            foreignField: '_id',
            as: 'features',
          },
        },
        {
          $lookup: {
            from: 'developers',
            localField: 'developers',
            foreignField: '_id',
            as: 'developers',
          },
        },
        {
          $lookup: {
            from: 'publishers',
            localField: 'publisher',
            foreignField: '_id',
            as: 'publisher',
          },
        },
        {
          $lookup: {
            from: 'operatingsystems',
            localField: 'os',
            foreignField: '_id',
            as: 'os',
          },
        },
        {
          $addFields: {
            discount: {
              $arrayElemAt: ['$discount', 0],
            },
            publisher: {
              $arrayElemAt: ['$publisher', 0],
            },
            platform: {
              $arrayElemAt: ['$platform', 0],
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
            discount: {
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
          $match: {
            $and: [
              ...(keyword
                ? [
                    {
                      title: {
                        $regex: keyword,
                        $options: 'i',
                      },
                    },
                  ]
                : []),
              !!price_min ? { price: { $gte: price_min } } : {},
              !!price_max ? { price: { $lte: price_max } } : {},
              ...orQuery,
            ],
          },
        },
        { $sort: { [sortByKey]: sortByOrder } },
        {
          $addFields: {
            discount: {
              $floor: '$discount',
            },
          },
        },
        {
          $facet: {
            products: [{ $skip: page * limit }, { $limit: limit }],
            count: [{ $count: 'count' }],
            genres: [
              { $unwind: '$genres' },
              {
                $group: {
                  _id: '$genres',
                  count: { $sum: 1 },
                },
              },
              {
                $project: {
                  slug: '$_id.slug',
                  name: '$_id.name',
                  _id: 0,
                  count: 1,
                },
              },
              { $sort: { count: -1, name: 1 } }, // optional
            ],
            os: [
              { $unwind: '$os' },
              {
                $group: {
                  _id: '$os',
                  count: { $sum: 1 },
                },
              },
              {
                $project: {
                  slug: '$_id.slug',
                  name: '$_id.name',
                  _id: 0,
                  count: 1,
                },
              },
              { $sort: { count: -1, name: 1 } }, // optional
            ],
            platforms: [
              {
                $group: {
                  _id: '$platform',
                  count: { $sum: 1 },
                },
              },
              {
                $project: {
                  slug: '$_id.slug',
                  name: '$_id.name',
                  _id: 0,
                  count: 1,
                },
              },
              { $sort: { count: -1, name: 1 } }, // optional
            ],
            publishers: [
              {
                $group: {
                  _id: '$publisher',
                  count: { $sum: 1 },
                },
              },
              {
                $project: {
                  slug: '$_id.slug',
                  name: '$_id.name',
                  _id: 0,
                  count: 1,
                },
              },
              { $sort: { count: -1, name: 1 } }, // optional
            ],
            features: [
              { $unwind: '$features' },
              {
                $group: {
                  _id: '$features',
                  count: { $sum: 1 },
                },
              },
              {
                $project: {
                  slug: '$_id.slug',
                  name: '$_id.name',
                  _id: 0,
                  count: 1,
                },
              },
              { $sort: { count: -1, name: 1 } }, // optional
            ],
            developers: [
              { $unwind: '$developers' },
              {
                $group: {
                  _id: '$developers',
                  count: { $sum: 1 },
                },
              },
              {
                $project: {
                  slug: '$_id.slug',
                  name: '$_id.name',
                  _id: 0,
                  count: 1,
                },
              },
              { $sort: { count: -1, name: 1 } }, // optional
            ],
          },
        },
        {
          $addFields: {
            count: { $arrayElemAt: ['$count', 0] },
          },
        },
        {
          $addFields: {
            count: '$count.count',
          },
        },
        {
          $addFields: {
            filters: {
              features: '$features',
              genres: '$genres',
              operatingSystems: '$os',
              platforms: '$platforms',
              publishers: '$publishers',
              developers: '$developers',
            },
          },
        },
        {
          $project: {
            products: 1,
            count: 1,
            filters: 1,
          },
        },
      ])
      .toArray();

    return {
      products: ProductMapper.toDtoList(result.products),
      count: result.count,
      filters: result.filters,
    };
  };
}
