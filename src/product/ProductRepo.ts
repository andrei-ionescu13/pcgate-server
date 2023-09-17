import { ObjectId } from 'mongodb';
import { Model } from 'mongoose';
import { Repo } from '../repo';
import { Product } from './model';
import { copyFileSync } from 'fs';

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
  price_min?: number;
  price_max?: number;
  page?: number;
}

interface ProductRepoI extends Repo {
  searchProducts: any;
  getProductBySlug: (slug: any) => Promise<Product>;
  getProducts: any;
  listNewReleases: any;
  getProductsCount: any;
  addProductReview: any;
  searchProductReviews: any;
  getProductReviewsCount: any;
  listProductReviews: any;
  deleteReview: any;
}

export class ProductRepo implements ProductRepoI {
  constructor(private ProductModel: Model<Product>) {}

  exists = async (id: string) => !!(await this.ProductModel.findById(id));

  getProduct = async (id: string) => {
    const result = await this.ProductModel.aggregate([
      {
        $match: {
          _id: new ObjectId(id),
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
    ]);

    return result?.[0];
  };

  updateProduct = async (id, props) => this.ProductModel.updateOne({ _id: id }, props);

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
      orQuery.push(
        ...os.map((x) => ({
          'os.name': {
            $regex: x,
            $options: 'i',
          },
        })),
      );
    }

    if (genres?.length) {
      orQuery.push(
        ...genres.map((x) => ({
          'genres.name': {
            $regex: x,
            $options: 'i',
          },
        })),
      );
    }

    if (developers?.length) {
      orQuery.push(
        ...developers.map((x) => ({
          'developers.name': {
            $regex: x,
            $options: 'i',
          },
        })),
      );
    }

    if (features?.length) {
      orQuery.push(
        ...features.map((x) => ({
          'features.name': {
            $regex: x,
            $options: 'i',
          },
        })),
      );
    }

    if (platforms?.length) {
      orQuery.push(
        ...platforms.map((x) => ({
          'platform.name': {
            $regex: x,
            $options: 'i',
          },
        })),
      );
    }

    let result = await this.ProductModel.aggregate([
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
            !!orQuery.length ? { $or: orQuery } : {},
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
    ]);

    // const checkDiscountIsActive = (discount) => {
    //   if (!discount) return false;
    //   return discount.startDate.getTime() <= Date.now() && (!discount.endDate || discount.endDate.getTime() > Date.now())
    // }

    // const applyDiscount = (price, discount) => {
    //   if (discount.type === "percentage") {
    //     return price - (discount.value / 100 * price)
    //   }

    //   return price - discount.value;
    // }

    // products = products.map((product) => {
    //   return ({
    //     ...product,
    //     price: checkDiscountIsActive(product?.discount) ? applyDiscount(product.price, product.discount) : product.price,
    //     originalPrice: checkDiscountIsActive(product?.discount) ? product.price : product.originalPrice
    //   })
    // })

    return result[0];
  };

  getProductBySlug = async (slug: string): Promise<Product> => {
    const result = await this.ProductModel.aggregate([
      {
        $match: {
          slug,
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
          from: 'features',
          localField: 'features',
          foreignField: '_id',
          as: 'features',
        },
      },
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
          from: 'publishers',
          localField: 'publisher',
          foreignField: '_id',
          as: 'publisher',
        },
      },
      {
        $lookup: {
          from: 'languages',
          localField: 'languages',
          foreignField: '_id',
          as: 'languages',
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
          platform: {
            $arrayElemAt: ['$platform', 0],
          },
          publisher: {
            $arrayElemAt: ['$publisher', 0],
          },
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
    ]);

    return result[0];
  };

  getProducts = (ids) =>
    this.ProductModel.aggregate([
      {
        $match: {
          _id: { $in: ids },
        },
      },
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
        $addFields: {
          keyCount: {
            $size: '$keys',
          },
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
        $addFields: {
          discount: {
            $floor: '$discount',
          },
        },
      },
    ]);

  listNewReleases = () => this.ProductModel.find({}).limit(12).populate('platform').lean();

  getProductsCount = (query) => {
    const { status } = query;

    return this.ProductModel.find({
      ...(status && {
        status,
      }),
    }).count();
  };

  addProductReview = (productId, reviewId) => {
    return this.ProductModel.updateOne(
      { _id: productId },
      {
        $push: {
          reviews: reviewId,
        },
      },
    );
  };

  searchProductReviews = async (id) => {
    const result = await this.ProductModel.aggregate([
      {
        $match: {
          _id: new ObjectId(id),
        },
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
      { $sort: { createdAt: -1 } },
    ]);

    return result;
  };

  getProductReviewsCount = async (id, query) => {
    const { keyword = '', status } = query;
    let { sortBy = 'createdAt' } = query;

    if (sortBy === 'user') {
      sortBy = 'user.email';
    }

    const result = await this.ProductModel.aggregate([
      {
        $match: {
          _id: new ObjectId(id),
        },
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
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user',
        },
      },
      {
        $set: {
          user: { $arrayElemAt: ['$user', 0] },
        },
      },
      {
        $match: {
          $and: [
            {
              $or: [
                {
                  'user.email': {
                    $regex: keyword,
                    $options: 'i',
                  },
                },
              ],
            },
            {
              ...(status && {
                status,
              }),
            },
          ],
        },
      },
      { $count: 'count' },
    ]);

    return result[0]?.count || 0;
  };

  listProductReviews = async (slug: string) => {
    const result = await this.ProductModel.aggregate([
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
    ]);

    return result;
  };

  deleteReview = (id, reviewId) =>
    this.ProductModel.findOneAndUpdate(
      { _id: id },
      {
        $pull: {
          reviews: reviewId,
        },
      },
      {
        new: true,
      },
    ).exec();
}
