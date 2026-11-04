import { Collection } from 'mongodb';
import { ProductReviewDoc, ReviewDoc } from '../model';
import { ProductReviewDto, ReviewDto, ReviewMapper, UserReviewDto } from '../reviewMapper';

export interface ReviewQueriesRepoI {
  getReview: (id: string) => Promise<ReviewDto | null>;
  getReviewByProductAndUser: (productId: string, userId: string) => Promise<ReviewDto | null>;
  listReviewsByProduct: (productId: string) => Promise<ReviewDto[]>;
  searchUserReviews: (
    userId: string,
    query: any,
  ) => Promise<{ reviews: UserReviewDto[]; count: number }>;
  searchProductReviews: (
    userId: string,
    query: any,
  ) => Promise<{ reviews: ProductReviewDto[]; count: number }>;
}

export class ReviewQueriesRepo implements ReviewQueriesRepoI {
  constructor(private collection: Collection<ReviewDoc>) {}

  async getReview(id: string) {
    const doc = await this.collection.findOne({ _id: id });
    if (!doc) return null;

    return ReviewMapper.toDto(doc);
  }

  async getReviewByProductAndUser(productId: string, userId: string) {
    const doc = await this.collection.findOne({ user: userId, product: productId });
    if (!doc) return null;

    return ReviewMapper.toDto(doc);
  }

  async listReviewsByProduct(productId: string) {
    const docs = await this.collection.find({ product: productId }).toArray();
    return ReviewMapper.toDtoList(docs);
  }

  async searchUserReviews(userId: string, query: any) {
    const { keyword = '', page = 1, limit, sortBy = 'createdAt' } = query;
    const mappedSortBy = {
      createdAt: {
        key: 'createdAt',
        order: -1,
      },
      productTitle: {
        key: 'product.title',
        order: 1,
      },
    };

    const sortByKey = mappedSortBy[sortBy].key;
    const sortByOrder = mappedSortBy[sortBy].order;

    const [result] = await this.collection
      .aggregate([
        {
          $match: {
            user: userId,
            // status: 'published',
          },
        },
        {
          $lookup: {
            from: 'products',
            localField: 'product',
            foreignField: '_id',
            as: 'product',
          },
        },
        {
          $unwind: '$product',
        },
        {
          $lookup: {
            from: 'platforms',
            localField: 'product.platform',
            foreignField: '_id',
            as: 'product.platform',
          },
        },
        {
          $unwind: {
            path: '$product.platform',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $match: {
            'product.title': {
              $regex: keyword,
              $options: 'i',
            },
          },
        },
        { $sort: { [sortByKey]: sortByOrder } },
        {
          $facet: {
            reviews: [{ $skip: (page - 1) * limit }, { $limit: limit }],
            count: [
              {
                $count: 'count',
              },
            ],
          },
        },
        {
          $addFields: {
            count: { $ifNull: [{ $arrayElemAt: ['$count.count', 0] }, 0] },
          },
        },
      ])
      .toArray();

    return {
      reviews: ReviewMapper.toUserReviewDtoList(result.reviews),
      count: result.count,
    };
  }

  async searchProductReviews(productId: string, query: any) {
    const { page = 1, limit } = query;

    const [result] = await this.collection
      .aggregate([
        {
          $match: {
            product: productId,
            status: 'published',
          },
        },
        {
          $facet: {
            reviews: [
              { $skip: (page - 1) * limit },
              { $limit: limit },
              {
                $lookup: {
                  from: 'users',
                  localField: 'user',
                  foreignField: '_id',
                  as: 'user',
                },
              },
              {
                $unwind: '$user',
              },
            ],
            count: [
              {
                $count: 'count',
              },
            ],
          },
        },
        {
          $addFields: {
            count: { $ifNull: [{ $arrayElemAt: ['$count.count', 0] }, 0] },
          },
        },
      ])
      .toArray();

    return {
      reviews: ReviewMapper.toProductReviewDtoList(result.reviews),
      count: result.count,
    };
  }
}
