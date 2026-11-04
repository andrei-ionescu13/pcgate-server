import { Collection } from 'mongodb';
import { CartPopulatedDoc, UserDoc } from '../../model';
import { UserDto, UserMapper } from '../../userMapper';
import { LibraryItemDto, LibraryItemMapper } from '../../libraryItemMapper';
import { ProductDto, ProductMapper } from '../../../product/productMapper';
import { CartDto, CartMapper } from '../../cartMappper';

export interface UserQueriesRepoI {
  getUser: (id: string) => Promise<UserDto | null>;
  getUserCart: (id: string) => Promise<CartDto | null>;
  getByEmail: (email: string) => Promise<UserDto | null>;
  searchLibrary: (id: string, query: any) => Promise<{ items: LibraryItemDto[]; count: number }>;
  listWishlistProducts: (id: string) => Promise<ProductDto[]>;
}

export class UserQueriesRepo implements UserQueriesRepoI {
  constructor(private collection: Collection<UserDoc>) {}

  async getUser(id: string) {
    const doc = await this.collection.findOne({ _id: id });
    if (!doc) return null;

    return UserMapper.toDto(doc);
  }

  async getUserCart(id: string) {
    const doc = await this.collection
      .aggregate<CartPopulatedDoc>([
        {
          $match: {
            _id: id,
          },
        },
        {
          $replaceRoot: {
            newRoot: '$cart',
          },
        },
        {
          $lookup: {
            from: 'coupons',
            localField: 'coupon',
            foreignField: '_id',
            as: 'coupon',
          },
        },
        {
          $lookup: {
            from: 'products',
            localField: 'items.product',
            foreignField: '_id',
            pipeline: [
              {
                $lookup: {
                  from: 'platforms',
                  localField: 'platform',
                  foreignField: '_id',
                  as: 'platform',
                },
              },
              {
                $set: {
                  platform: { $first: '$platform' },
                },
              },
            ],
            as: 'products',
          },
        },
        {
          $set: {
            items: {
              $map: {
                input: '$items',
                as: 'item',
                in: {
                  $mergeObjects: [
                    '$$item',
                    {
                      product: {
                        $first: {
                          $filter: {
                            input: '$products',
                            as: 'product',
                            cond: {
                              $eq: ['$$product._id', '$$item.product'],
                            },
                          },
                        },
                      },
                    },
                  ],
                },
              },
            },
          },
        },
        {
          $unset: 'products',
        },
      ])
      .next();
    if (!doc) return null;

    return CartMapper.toDto(doc);
  }

  async getByEmail(email: string) {
    const doc = await this.collection.findOne({ email });
    if (!doc) return null;

    return UserMapper.toDto(doc);
  }

  async searchLibrary(id, query) {
    let { keyword = '', page = 1, limit, sortBy = 'createdAt' } = query;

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
            _id: '01a172da-5cb1-731d-b377-879ecc0181f7',
          },
        },
        {
          $unwind: {
            path: '$library',
          },
        },
        {
          $replaceRoot: {
            newRoot: '$library',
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
          $unwind: {
            path: '$product',
          },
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
          },
        },
        {
          $lookup: {
            from: 'keys',
            localField: 'key',
            foreignField: '_id',
            as: 'key',
          },
        },
        {
          $unwind: {
            path: '$key',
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
            items: [{ $skip: (page - 1) * limit }, { $limit: limit }],
            count: [{ $count: 'count' }],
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
      items: LibraryItemMapper.toDtoList(result.items),
      count: result.count,
    };
  }

  listWishlistProducts = async (id: string) => {
    const doc = await this.collection
      .aggregate([
        {
          $match: { _id: id },
        },
        {
          $lookup: {
            from: 'products',
            localField: 'wishlist',
            foreignField: '_id',
            pipeline: [
              {
                $match: {
                  status: 'published',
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
                $unwind: {
                  path: '$platform',
                  preserveNullAndEmptyArrays: true,
                },
              },
            ],
            as: 'wishlist',
          },
        },
      ])
      .next();

    return ProductMapper.toDtoList(doc.wishlist);
  };
}
